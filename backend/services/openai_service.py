import base64
from openai import AsyncOpenAI
from config import OPENAI_API_KEY

client = AsyncOpenAI(api_key=OPENAI_API_KEY)

async def generate_thumbnail(prompt: str, style_prompt: str, headshot_url: str) -> bytes:
    """
    Generates a thumbnail using OpenAI DALL-E API.

    Args:
        prompt: The prompt for generating the thumbnail.
        style_prompt: The style prompt for generating the thumbnail.
        headshot_url: The URL of the headshot to be included in the thumbnail.

    Returns:
        The generated thumbnail as bytes.
    """
    full_prompt = (
        f"{style_prompt}\n\n"
        f"User Request: {prompt}\n\n"
        "IMPORTANT: The generated thumbnail must prominantly feature the person"
        "shown in provided headshot photo. Keep their likeness accurate"
    )

    response = await client.responses.create(
        model="gpt-4.1-mini",
        input=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "input_image",
                        "image_url": headshot_url
                    },
                    {"type": "input_text", "text": full_prompt},
                ],
            },
        ],
        tools=[
            {
                "type": "image_generation",
                "model": "gpt-image-2",
                "size": "1024x1024",
                "quality": "high",
                "output_format": "png",
            },
        ],
    )

    for item in response.output:
        if item.type == "image_generation_call" and item.result:
            return base64.b64decode(item.result)

    raise Exception("No valid image found in the response")