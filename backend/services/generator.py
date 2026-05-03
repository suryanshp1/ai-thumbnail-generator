import asyncio
import logging
from sqlmodel import Session, select
from database import engine
from models import Job, Thumbnail
from services.openai_service import generate_thumbnail
from services.imagekit_service import upload_file

logger = logging.getLogger(__name__)

STYLES = {
    "bold_dramatic": (
        "Create a bold, dramatic youtube thumbnail with high contrast, "
        "deep shadows, and intense colors. The person should be the focus with "
        "The person's face should be prominant with dramatic expression"
        "with an intense, engaging look directy at the camera."
    ),
    "clean_minimal": (
        "Create a clean, minimalist youtube thumbnail with "
        "clean composition, simple color palette, and "
        "clear typography. keep the person's face visible but the composition"
        "should be uncluttered and elegant. The person should have a neutral"
        "and professional expression with direct eye contact."
    ),
    "vibrant_energetic": (
        "Create a vibrant, energetic youtube thumbnail with "
        "bright colors, dynamic composition, and "
        "bold typography. The composition should feel lively and "
        "engaging with energetic pose.The person's face should be prominant with a friendly"
        "and approachable look with a slight smile."
    ),
    "cinematic_dramatic": (
        "Create a cinematic, dramatic youtube thumbnail with "
        "rich colors, film-grain texture, and "
        "dramatic lighting."
        "The person's face should be prominant with cinematic expression"
        "with an engaging look directy at the camera."
    ),
    "modern_tech": (
        "Create a modern, tech-focused youtube thumbnail with "
        "clean lines, geometric shapes, and "
        "futuristic typography."
        "The person's face should be prominant with neutral expression"
        "with an engaging look directy at the camera."
    ),
    "professional_corporate": (
        "Create a professional, corporate youtube thumbnail with "
        "clean composition, simple color palette, and "
        "clear typography."
        "The person's face should be prominant with professional expression"
        "with an engaging look directy at the camera."
    ),
}

STYLE_ORDER = [
    "bold_dramatic",
    "clean_minimal",
    "vibrant_energetic",
    "cinematic_dramatic",
    "modern_tech",
    "professional_corporate",
]

async def generate_single_thumbnail(thumbnail_id: str, prompt: str, headshot_url: str):
    # DB mark -> generating
    with Session(engine) as session:
        thumbnail = session.get(Thumbnail, thumbnail_id)
        if not thumbnail:
            return
        thumbnail.status = "generating"
        style_name = thumbnail.style_name
        session.add(thumbnail)
        session.commit()

    style_prompt = STYLES.get(style_name, "")

    # AI call
    try:
        image_byte = await generate_thumbnail(
            prompt=prompt,
            style_prompt=style_prompt,
            headshot_url=headshot_url
        )
        with Session(engine) as session:
            thumbnail = session.get(Thumbnail, thumbnail_id)
            if not thumbnail:
                return
            job_id = thumbnail.job_id
            job = session.get(Job, job_id)
        
        # upload this image
        url = upload_file(
            file_bytes=image_byte, 
            file_name=f"{job_id}_{thumbnail_id}.png",
            folder=f"thumbnails/{job_id}/"
        )

        # DB call save the url + mark uploaded
        with Session(engine) as session:
            thumbnail = session.get(Thumbnail, thumbnail_id)
            if not thumbnail:
                return
            thumbnail.status = "uploaded"
            thumbnail.image_url = url
            session.add(thumbnail)
            session.commit()
        logger.info(f"Generated and uploaded thumbnail {thumbnail_id} for job {job_id}")
    except Exception as e:
        logger.error(f"AI Generation failed for {thumbnail_id}", exc_info=True)
        with Session(engine) as session:
            thumbnail = session.get(Thumbnail, thumbnail_id)
            if not thumbnail:
                return
            thumbnail.status = "failed"
            thumbnail.error_message = str(e)[:500]
            session.add(thumbnail)
            session.commit()

async def process_job(job_id:str):
    # mark job as processing
    with Session(engine) as session:
        job = session.get(Job, job_id)
        if not job:
            return
        job.status = "processing"
        prompt = job.prompt
        headshot_url = job.headshot_url
        session.add(job)
        session.commit()

    # find all thumnails for this job
    with Session(engine) as session:
        job = session.get(Job, job_id)
        if not job:
            return
        job.status = "processing"
        session.add(job)
        session.commit()

        thumbnails = session.exec(
            select(Thumbnail).where(Thumbnail.job_id == job_id)
        ).all()
        thumbnails_ids = [t.id for t in thumbnails]
    
    # start one worker for each thumbnail
    tasks = [
        generate_single_thumbnail(tid, prompt, headshot_url) for tid in thumbnails_ids
    ]
    
    # wait for all workers to finish
    await asyncio.gather(*tasks, return_exceptions=True)
    
    # mark the job as completed/failed
    with Session(engine) as session:
        thumbnails = session.exec(
            select(Thumbnail).where(Thumbnail.job_id == job_id)
        ).all()
        all_failed = all(t.status == "failed" for t in thumbnails)
        if all_failed:
            job.status = "failed"
        else:
            job.status = "completed"
        session.add(job)
        session.commit()
    logger.info(f"Completed job {job_id}")