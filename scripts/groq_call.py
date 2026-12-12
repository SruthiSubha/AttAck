import os

from dotenv import load_dotenv
from openai import OpenAI


load_dotenv()


# Set GROQ_API_KEY in the local .env file. Do not commit the real key.
api_key = os.environ.get("GROQ_API_KEY")
if not api_key:
    raise RuntimeError(
        "GROQ_API_KEY is not set. Add it to the local .env file and try again."
    )


client = OpenAI(
    api_key=api_key,
    base_url="https://api.groq.com/openai/v1",
)


def generate(prompt: str, model: str = "llama-3.1-8b-instant") -> str:
    response = client.chat.completions.create(
        model=model,
        messages=[
            {
                "role": "user",
                "content": prompt,
            }
        ],
    )
    content = response.choices[0].message.content
    if not content:
        raise RuntimeError("Groq returned no text.")
    return content


if __name__ == "__main__":
    print(generate("Explain prompt injection in one short sentence."))
