import hashlib
import os
import sqlite3
from contextlib import closing
from pathlib import Path

from google import genai
from dotenv import load_dotenv


load_dotenv()


MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
CACHE_DB = Path(__file__).with_name("llm_cache.sqlite3")
PROMPT = (
    "Explain prompt injection to a software engineer in three short bullets. "
    "Distinguish it from an ordinary user instruction."
)


def cached_generate(prompt: str) -> tuple[str, bool]:
    """Return a cached answer when available, otherwise call Gemini and cache it."""
    cache_key = hashlib.sha256(
        f"{MODEL}\0{prompt}".encode("utf-8")
    ).hexdigest()

    with closing(sqlite3.connect(CACHE_DB)) as connection:
        with connection:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS responses (
                    cache_key TEXT PRIMARY KEY,
                    model TEXT NOT NULL,
                    response TEXT NOT NULL
                )
                """
            )
            row = connection.execute(
                "SELECT response FROM responses WHERE cache_key = ?",
                (cache_key,),
            ).fetchone()

    if row:
        return row[0], True

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not set. Set it in your terminal and try again."
        )

    client = genai.Client(api_key=api_key)
    result = client.models.generate_content(model=MODEL, contents=prompt)
    if not result.text:
        raise RuntimeError("The model returned no text; nothing was cached.")

    with closing(sqlite3.connect(CACHE_DB)) as connection:
        with connection:
            connection.execute(
                """
                INSERT OR IGNORE INTO responses (cache_key, model, response)
                VALUES (?, ?, ?)
                """,
                (cache_key, MODEL, result.text),
            )
            row = connection.execute(
                "SELECT response FROM responses WHERE cache_key = ?",
                (cache_key,),
            ).fetchone()

    if row is None:
        raise RuntimeError("Could not read the generated response from the cache.")
    return row[0], False


if __name__ == "__main__":
    answer, was_cached = cached_generate(PROMPT)
    print(f"Cache: {'HIT' if was_cached else 'MISS'}")
    print(answer)
