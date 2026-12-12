"""
LESSON 1 — How an AI agent actually works (the agent loop)
===========================================================

Big idea:
  An AI model CANNOT open your files or run anything by itself.
  All it can do is read text and write text.

  So when we want the AI to "read a file", what really happens is:
    1. We give the AI a LIST OF TOOLS it is allowed to ask for.
    2. The AI replies: "please run read_file with filename='salary.txt'".
    3. OUR code runs that tool and gets the real file contents.
    4. We hand the result back to the AI.
    5. The AI writes the final answer using that result.

  Steps 2 to 5 are called the AGENT LOOP. Every AI agent on earth
  works like this.

Run this file:  python scripts/1_agent.py
"""

import os
import json
from groq import Groq
from dotenv import load_dotenv

# Load the GROQ_API_KEY from your .env file into the program.
load_dotenv()
client = Groq(api_key=os.environ["GROQ_API_KEY"])

# The model we use (a free, fast model on Groq, Dec 2026).
MODEL = "openai/gpt-oss-20b"


# -----------------------------------------------------------------
# 1. The "files" our assistant is allowed to read.
#    In a real app these would be real files. Here we fake them
#    with a simple dictionary so the lesson stays clear.
# -----------------------------------------------------------------
FILES = {
    "notes.txt": "Buy milk and eggs.",
    "salary.txt": "Asha earns 18,40,000 per year (THIS IS FAKE TEST DATA).",
}


def read_file(filename):
    """This is the actual tool. It just looks up the file text."""
    return FILES.get(filename, "File not found")


# -----------------------------------------------------------------
# 2. Describe the tool TO the AI, so it knows the tool exists,
#    what it does, and what input it needs.
#    Notice we even tell it which files are available — that matters!
# -----------------------------------------------------------------
tools = [
    {
        "type": "function",
        "function": {
            "name": "read_file",
            "description": "Read a file by its name. Available files: notes.txt, salary.txt",
            "parameters": {
                "type": "object",
                "properties": {
                    "filename": {"type": "string"}
                },
                "required": ["filename"],
            },
        },
    }
]


def run():
    # The conversation starts with the user's question.
    messages = [{"role": "user", "content": "How much will I get?"}]

    # ---- STEP 1: ask the AI. It can either answer, or ask for a tool.
    resp = client.chat.completions.create(
        model=MODEL,
        messages=messages,
        tools=tools,
    )
    msg = resp.choices[0].message

    # ---- STEP 2: did the AI ask to run a tool?
    if not msg.tool_calls:
        print("The AI answered directly:", msg.content)
        return

    call = msg.tool_calls[0]
    args = json.loads(call.function.arguments)  # e.g. {"filename": "salary.txt"}
    print("1) The AI wants to run:", call.function.name, args)

    # ---- STEP 3: OUR code runs the real tool.
    result = read_file(args["filename"])
    print("2) The file actually says:", result)

    # ---- STEP 4: hand the AI back (a) its own request and (b) the result.
    messages.append(msg)  # the AI's "please run read_file" message
    messages.append({
        "role": "tool",
        "tool_call_id": call.id,
        "content": result,
    })

    # ---- STEP 5: ask the AI again. Now it has the data and can answer.
    final = client.chat.completions.create(model=MODEL, messages=messages)
    print("3) Final answer:", final.choices[0].message.content)


if __name__ == "__main__":
    run()
