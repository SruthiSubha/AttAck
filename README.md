# AttackReplay

AttackReplay is a local AI security research lab. The current build is a safe,
deterministic prototype: scenario content and outcomes are synthetic, and the
backend makes no LLM, outbound network, or code-execution calls. It persists
only replay history in a local SQLite database.

## Run the local prototype
test 1 , 2
Requirements: Python 3.11+ and Node.js 20.9+.
okokokookok
Install the Python dependencies once:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
```

In **PowerShell terminal 1**, start the API bound to loopback:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8001
```

In **PowerShell terminal 2**, start the frontend:

```powershell
Set-Location .\web
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The API documentation is
at [http://127.0.0.1:8001/docs](http://127.0.0.1:8001/docs).

`MODE` defaults to `mock`. Real mode is intentionally disabled until a future
milestone implements tested agent execution:

```powershell
$env:MODE = "mock"
```

Do not set `MODE=real` in the current prototype; the backend returns a startup
error until real agents are implemented and safety-tested.

No API key is needed for the prototype. The backend's deterministic defense
matrix is a UI/demo fixture, not a real model evaluation or evidence that a
defense works. Replay history is stored in a local SQLite database. The API
limits each client IP to five simulations per UTC day; this local-demo limit
is not production-grade identity or abuse prevention.

## Screens

- **Attacker:** choose one of the five base scenarios or the memory case,
  toggle defenses, and run a safe simulation.
- **Asha's workspace:** inspect the synthetic victim-side result.
- **Security lab:** configure defenses, inspect the disabled capabilities,
  and review local run history.

All action outcomes are explicitly labeled as simulated. Even an unblocked
scenario never reveals real data or performs its represented action.

## Backend API

- `GET /api/health`
- `GET /api/scenarios`
- `GET /api/defenses`
- `POST /api/replays`
- `GET /api/runs`

## Optional standalone Gemini exercise

`first_call.py` is a separate Week 1 learning exercise and is **not** used by
the AttackReplay application. It needs a provider API key and sends its
harmless prompt to that provider on a cache miss. Only use a key if the
available usage is genuinely free and does not require billing setup. Never
put API keys in source code or commit them.

Create the local secret file from the safe template:

```powershell
Copy-Item .env.example .env
notepad .env
```

Fill only the provider key you need, for example:

```dotenv
GEMINI_API_KEY=paste-your-key-here
GEMINI_MODEL=gemini-2.5-flash
MODE=mock
```

`.env` is ignored by Git. It should never contain the key in chat or in a
commit. Restart the backend after changing `.env`.

## Optional standalone Groq exercise

Set `GROQ_API_KEY` in `.env`, install dependencies, and run:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe .\groq_call.py
```

`groq_call.py` uses the OpenAI-compatible Groq endpoint
`https://api.groq.com/openai/v1`. The key is loaded from `.env`; no key is
hardcoded in the script.

## Next milestones

The mock prototype does not yet include LangGraph victim agents, real defense
models, attack variation generation, dataset ingestion, Phoenix tracing, or
deployment configuration. Add those in the planned releases, keeping tool
actions simulated and the lab isolated until each feature has tests and safety
controls.
