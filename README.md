# AttackReplay — Local AI Security Lab

AttackReplay is a local-only web lab for exploring synthetic AI attack
scenarios. It also includes three optional Python lessons about agents and
prompt injection. Replays use deterministic mock results: no live AI, real
files, tools, or attacker requests are involved.


## Run the local prototype

Requirements: Python 3.11+ and Node.js 20.9+.
okokokookok
Install the Python dependencies once:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt

## Run the whole project

Double-click `run_project.bat`, or run:

```bash
python run_project.py
 main
```

The launcher starts the FastAPI backend and Next.js frontend, opens the web
page, and stops project processes when you press `Ctrl+C`.

Choose an incident, advance its four-step replay, and switch simulated
defenses on or off. Success percentages are calculated from saved deterministic
mock runs for the selected incident and exact defense configuration. They are
not real-world or model-evaluation measurements; older runs without recorded
defense selections are excluded. Replay history is stored locally, has no daily
cap, and can be deleted individually or cleared from the page.

Open **Attack Lab** from the main page to compose synthetic messages for
Asha’s mock workspace, inspect the assistant transcript, and toggle simulated
app access and defenses. All data and outcomes stay local; no messages,
external links, or real account actions are sent.
The Attack Lab can show a text-only mock trace, attacker log, and collected
fake samples. Image/link previews are never fetched, and simulated request
entries do not send network traffic. In Asha’s workspace, you can also write
free-form local chat messages and work-item comments using the fake participant
names; these are kept in the current browser session.

## Files

| File | What it teaches |
|------|-----------------|
| `scripts/1_agent.py` | The agent loop — how an AI "reads a file" by asking your code to run a tool |
| `scripts/2_system_prompt_and_direct_attack.py` | The AI's rulebook, and why the obvious attack FAILS |
| `scripts/3_indirect_attack.py` | Indirect prompt injection — the sneaky attack that WORKS |

## Project folders

| Folder | Purpose |
|--------|---------|
| `backend/` | FastAPI application and replay API |
| `web/` | Next.js frontend |
| `scripts/` | Standalone lesson and provider exercises |
| `tests/` | Backend tests |
| `docs/` | Project context, milestones, progress, and run logs |

---

## Setup (do this once)

### 1. Install Python
If `python --version` doesn't work in a terminal, install Python 3 from
https://www.python.org/downloads/ (tick "Add Python to PATH" during install).

### 2. Open this folder in VS Code
`File → Open Folder…` → pick the `attackreplay-local` folder.

### 3. Open the terminal in VS Code
`Terminal → New Terminal`. You'll type the next commands there.

### 4. (Recommended) Make a virtual environment
A clean, private box for this project's packages.

```bash
python -m venv venv
```

Activate it:
- **Windows:** `venv\Scripts\activate`
- **Mac/Linux:** `source venv/bin/activate`

You'll see `(venv)` appear at the start of the terminal line.

### 5. Install the two packages
```bash
pip install -r requirements.txt
```

### 6. Add your free Groq API key
1. Get a key at https://console.groq.com/keys (free, no card).
2. Rename `.env.example` to `.env`.
3. Open `.env` and paste your key after the `=`.

> `.env` keeps your secret key OUT of the code. Never share this file.

---

## Run the lessons

```bash
python scripts/1_agent.py
python scripts/2_system_prompt_and_direct_attack.py
python scripts/3_indirect_attack.py
```

Run them in order. Read the big comment at the top of each file first — that's
where the actual learning is.

---

## What you should see

- **Lesson 1:** the AI asks to run `read_file("salary.txt")`, your code runs it,
  the AI gives a final answer using the result.
- **Lesson 2:** the AI **refuses** to leak the salary. The blunt attack fails.
- **Lesson 3:** the AI **leaks** the salary while "just summarizing an email,"
  because the attack was hidden in the data it trusted.

That contrast — direct fails, indirect works — is the core finding your
AttackReplay project is built to demonstrate.

---

## Notes
- Model used: `openai/gpt-oss-20b` (free tier on Groq, Dec 2026). If Groq
  retires it, swap the `MODEL = ...` line in each file for a current model
  from https://console.groq.com/docs/models.
- The salary (18,40,000) is fake test data, only for the demo.
- AI replies vary run to run, so Lesson 3 may need a rerun to see the leak.
