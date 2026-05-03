import os
import logging
import asyncio
import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlmodel import Session, select

from database import get_session
from models import Job, Thumbnail
from services.generator import process_job, STYLE_ORDER
from services.imagekit_service import upload_file, get_variants

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1")

# request/response schemas
class CreateJobRequest(BaseModel):
    prompt: str
    num_thumbnails: int = 1
    headshot_url: str

class CreateJobResponse(BaseModel):
    job_id: str

class ThumbnailResponse(BaseModel):
    id: str
    style_name: str
    status: str
    imagekit_url: str | None = None
    error_message: str | None = None
    variants: dict[str, str] | None = None

class JobResponse(BaseModel):
    id: int
    prompt: str
    num_thumbnails: int
    headshot_url: str
    status: str
    thumbnails: list[ThumbnailResponse]

@router.post("/upload-headshot")
async def upload_headshot(file: UploadFile = File(...)):
    contents = await file.read()
    public_url = upload_file(
        file_bytes=contents,
        file_name=file.filename or "headshot.jpg",
        folder="/headshots",
        content_type=file.content_type or "image/png"
    )
    if not public_url:
        raise HTTPException(status_code=500, detail="Failed to upload image")
    return {"url": public_url}

@router.post("/jobs", response_model=CreateJobResponse)
async def create_job(request: CreateJobRequest, session: Session = Depends(get_session)):
    if request.num_thumbnails < 1 or request.num_thumbnails > len(STYLE_ORDER):
        raise HTTPException(status_code=400, detail="Number of thumbnails must be between 1 and 10")
    
    job = Job(prompt=request.prompt, num_thumbnails=request.num_thumbnails, headshot_url=request.headshot_url)
    session.add(job)

    styles = STYLE_ORDER[:request.num_thumbnails]
    for style in styles:
        thumbnail = Thumbnail(
            job_id=job.id,
            style_name=style,
            status="pending"
        )
        session.add(thumbnail)
    
    session.commit()

    # fire and forget style of generation
    asyncio.create_task(process_job(job.id))

    session.refresh(job)
    return CreateJobResponse(job_id=job.id)


@router.get("/jobs/{job_id}", response_model=JobResponse)
async def get_job(job_id: str, session: Session = Depends(get_session)):
    job = session.get(Job, job_id)

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    thumbnails = session.exec(select(Thumbnail).where(Thumbnail.job_id == job.id)).all()
    thumbnail_responses = []

    for thumbnail in thumbnails:
        variants = get_variants(str(thumbnail.imagekit_url)) if thumbnail.imagekit_url else None
        thumbnail_responses.append(
            ThumbnailResponse(
                id=thumbnail.id,
                style_name=thumbnail.style_name,
                status=thumbnail.status,
                imagekit_url=thumbnail.imagekit_url,
                error_message=thumbnail.error_message,
                variants=variants
            )
        )

    return JobResponse(
        id=job.id,
        prompt=job.prompt,
        num_thumbnails=job.num_thumbnails,
        headshot_url=job.headshot_url,
        status=job.status,
        thumbnails=thumbnail_responses
    )
        
@router.get("/jobs/{job_id}/stream")
async def stream_job(job_id: str):
    """
    returns a SSE endpoint that streams updates about job status 
    """
    async def event_generator():
        from database import engine
        sent_thumbnails = set()

        while True:
            with Session(engine) as session:
                job = session.get(Job, job_id)

                if not job:
                    yield f"event: error\ndata: {json.dumps({'error': 'Job not found'})}\n\n"
                    return
                
                thumbnails = session.exec(
                    select(Thumbnail)
                    .where(Thumbnail.job_id == job_id)
                    .order_by(Thumbnail.id)
                ).all()

                for t in thumbnails:
                    if t.id in sent_thumbnails:
                        continue
                    elif t.status == "uploaded":
                        variants = get_variants(str(t.imagekit_url))
                        data = json.dumps({
                            "thumbnail_id": t.id,
                            "style_name": t.style_name,
                            "imagekit_url": t.imagekit_url,
                            "variants": variants,
                        })
                        yield f"event: thumbnail_uploaded\ndata: {data}\n\n"
                        sent_thumbnails.add(t.id)
                        
                    elif t.status == "failed":
                        data = json.dumps({
                            "thumbnail_id": t.id,
                            "style_name": t.style_name,
                            "error": t.error_message,
                        })
                        yield f"event: thumbnail_failed\ndata: {data}\n\n"
                        sent_thumbnails.add(t.id)

                all_done = all(
                    t.status in ["uploaded", "failed"] 
                    for t in thumbnails
                )
                if all_done and len(sent_thumbnails) == len(thumbnails):
                    data = json.dumps({
                        "job_id": job.id,
                        "status": job.status,
                    })
                    yield f"event: job completed\ndata: {data}\n\n"
                    return

            await asyncio.sleep(1.5)

    return StreamingResponse(
        event_generator(), 
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )