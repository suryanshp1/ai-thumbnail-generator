from imagekitio import ImageKit

from config import IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT

imagekit = ImageKit(
    private_key=IMAGEKIT_PRIVATE_KEY,
)


def upload_file(file_bytes: bytes, file_name: str, folder: str, content_type: str = "image/png"):
    """
    Upload a file to ImageKit and return CDN url

    Parameters:
    file_bytes (bytes): The file to upload
    file_name (str): The name of the file
    folder (str): The folder to upload the file to
    content_type (str): The content type of the file

    Returns:
    dict: The response from ImageKit
    """
    try:
        response = imagekit.files.upload(
            file=file_bytes,
            # file=(file_bytes, file_name, content_type),
            file_name=file_name,
            folder=folder,
            is_private_file=False,
            use_unique_file_name=True,
        )
        return response.url
    except Exception as e:
        print(e)
        return None

def get_variants(base_url: str) -> dict:
    return {
        "small": f"{base_url}?tr=w-1280,h-720,c-maintain_ratio,fo-auto",
        "medium": f"{base_url}?tr=w-1080,h-1920,c-maintain_ratio,fo-auto",
        "large": f"{base_url}?tr=w-1080,h-1080,c-maintain_ratio,fo-auto",
    }