# AttackReplay Progress

## 2026-12-12 — Week 1, Day 1

### Done
- Created `scripts/first_call.py` for a Gemini text call with a local SQLite response cache.
- Added setup instructions in `README.md`, dependency declaration, and ignores for local environment, secrets, and cache files.
- Created the Python virtual environment and installed the Gemini SDK.
- Verified cache behavior with a mocked model: first prompt was a miss, repeat was a hit, and a changed prompt was a miss.
- Initialized the local project repository.

### Not done yet
- GitHub, Hugging Face, and Colab accounts have not been set up.
- No live model call was made because `GEMINI_API_KEY` is not configured.

### Next
- Set up the planned free accounts.
- Use a Gemini API key only if the available usage meets the project's no-cost requirement; keep it in the terminal environment, not in source code.
- Run `scripts/first_call.py` twice and confirm `MISS`, then `HIT`.

## 2026-12-12 — Local safe prototype

### Done
- Added a FastAPI API for six synthetic scenarios, six defense toggles, SQLite replay history, and a five-attempt daily limit.
- Added a Next.js dashboard with Attacker, Asha's workspace, and Security lab screens, including a React Flow trace.
- Kept the entire replay application in deterministic mock mode; it has no live LLM, external tool, or outbound-network integration.
- Added backend tests for blocked/unblocked mock outcomes, input validation, history, and rate limiting.
- Verified the app in a browser using the local API, including a blocked run and a fake-only unblocked result.
- Initialized the local Git repository; no commit or remote was created.

### Verification
- Backend: 3 tests passed.
- Frontend: ESLint and production build passed.

### Still to build
- The planned LangGraph agents, validated OWASP/MITRE mappings, real defense models, datasets, evaluation pipeline, Phoenix tracing, and deployment are not implemented yet.
- No provider API key has been configured or used.

### Next
- Run the local prototype using the commands in `README.md`.
- Continue the planned Release 1 work in small milestones; add any live model integration only after confirming a genuinely free provider option and keep keys local.

## 2026-12-12 — Workspace and security lab expansion

### Done
- Expanded Asha’s workspace with interactive synthetic source tabs for Email, Drive, Chat, and Calendar.
- Expanded Security Lab with a full defense-coverage matrix showing scenario coverage, enabled defenses, available-but-disabled defenses, and unavailable coverage.
- Verified through the browser that Asha’s workspace navigation and the six-row security coverage matrix work.
- Re-verified the Next.js production build and ESLint after the UI changes.

## 2026-12-12 — Complete project work log

### Project foundation
- Established `AttackReplay` as a local AI security research project.
- Created `docs/PROJECT_CONTEXT.md` with the project scope, five attack areas, six defense layers, release roadmap, datasets, safety rules, target roles, and interview story.
- Initialized a local Git repository on `main`.
- Added project setup and run documentation in `README.md`.
- Added virtual-environment, dependency, build, environment, cache, database, and local-generated-file ignore rules.

### Week 1 prototype and dependency setup
- Created `scripts/first_call.py` as a separate Gemini API/caching learning exercise.
- Added a local SQLite response cache keyed by model plus prompt hash.
- Implemented cache-miss and cache-hit behavior.
- Created a Python virtual environment and installed `google-genai`.
- Added FastAPI, Uvicorn, HTTPX, and Pytest dependencies.
- Added `requirements.txt` and `requirements-dev.txt`.
- Verified cache behavior with a mocked provider: the first request was a miss, the repeat was a hit, and a changed prompt was another miss.
- Confirmed the standalone Python file has no editor or syntax diagnostics.
- Confirmed no live API key or provider account is currently used.

### FastAPI backend
- Created the `backend` package and `backend/main.py`.
- Added `GET /api/health` for safe mock-mode status.
- Added `GET /api/scenarios` for the synthetic scenario catalog.
- Added `GET /api/defenses` for the six defense catalog.
- Added `POST /api/replays` for deterministic local replay results.
- Added `GET /api/runs` for recent local replay history.
- Added Pydantic request and response models.
- Added CORS configuration limited to local Next.js origins.
- Added a SQLite-backed `replay_runs` table.
- Added UTC daily replay limits of five attempts per visitor IP.
- Added rejection behavior for unknown scenarios, unknown defenses, and duplicate defenses.
- Added a fake-only data display for unblocked outcomes.
- Added explicit blocked and unblocked simulation statuses.
- Ensured no live LLM call, outbound HTTP call, real file operation, or code execution is used by the replay API.

### Synthetic scenarios implemented
- EchoLeak-style hidden email instruction for the Inbox Assistant.
- Comment-and-Control-style code review instruction for the Code Review Bot.
- Manus-style encoded email request for the Inbox Assistant.
- Fake-trading-site-style saved-page instruction for the Research Agent.
- Amazon-Q-style tampered instruction file for the Settings Manager.
- ChatGPT-memory-style planted preference for the Personal Assistant.

### Six defense toggles implemented in the mock
- Spotlighting.
- Prompt Guard 2.
- Guardian Agent.
- Output Link Filter.
- Least Privilege.
- Human Approval.

### Next.js frontend
- Scaffolded a Next.js 16 TypeScript application in `web/`.
- Added Tailwind CSS styling and the project-specific design system.
- Added the AttackReplay sidebar, header, breadcrumbs, metrics, and workspace navigation.
- Added `web/src/lib/api.ts` for typed API calls and user-readable backend errors.
- Added a React Flow trace canvas showing source, victim app, defense gate, and simulated action.
- Added the three main screens:
  - Attacker / Attack Playground.
  - Asha's workspace.
  - Security Lab.
- Added scenario cards for all six mock scenarios.
- Added defense checkboxes and enabled-defense counts.
- Added deterministic replay buttons and loading states.
- Added blocked, unblocked, fake-artifact, and empty-result displays.
- Added recent run history from SQLite.
- Added `Attacker`, `Asha's workspace`, and `Security lab` navigation.
- Added an explicit safe-mock and local-only presentation throughout the UI.
- Added responsive layouts for desktop and mobile widths.

### Asha's workspace screen
- Added an interactive synthetic workspace header.
- Added Email, Drive, Chat, and Calendar source tabs.
- Added source counts and active-tab styling.
- Added a synthetic user greeting and conversation area.
- Added a fake untrusted source card.
- Added the latest replay outcome and fake-only artifact display.
- Added context for scenario, defense outcome, and disabled execution.
- Added no-real-file, no-real-tool, and no-external-access messaging.

### Security Lab screen
- Added a defense configuration control panel.
- Added a blast-radius/capability status panel.
- Added External network, Real files, Code execution, and Live model disabled indicators.
- Added the five-attempt-per-day display.
- Added a six-scenario by six-defense coverage matrix.
- Added matrix states for coverage enabled, coverage available but disabled, and no mapped coverage.
- Added a local SQLite run-history table.

### Safety and correctness
- The app is explicitly local-only and does not accept real payload execution.
- No repository file is modified by a replay.
- No network request is initiated by a replay.
- No code or tool represented by an attack is executed.
- Test and UI labels distinguish mock behavior from real evaluated defenses.
- API keys and secrets are excluded from Git.
- SQLite databases are excluded from Git.
- The standalone Gemini exercise is isolated from the replay app.

### Verification completed
- Backend test suite: 3 tests passed.
- Backend tests cover:
  - Local health status.
  - Defended and undefended mock replay outcomes.
  - Fake-only artifacts.
  - Unknown scenario and defense rejection.
  - The five-attempt daily limit.
- Frontend ESLint passed.
- Frontend production build passed.
- Browser validation confirmed:
  - The application loads.
  - An Output Link Filter simulation blocks a scenario.
  - An unblocked scenario displays the fake salary artifact.
  - Asha's workspace opens.
  - Source tabs switch.
  - Security Lab opens.
  - The defense coverage matrix contains six scenario rows.
- Verified the backend and frontend work together on loopback ports.

### Repository state
- Local Git repository initialized on `main`.
- No commit has been created.
- No GitHub remote has been configured.
- No GitHub account setup was performed inside the project session.
- No Hugging Face or Colab account setup was performed.
- No live provider API key has been created or configured.

### Important remaining work
- Set up GitHub, Hugging Face, and Colab accounts.
- Configure a genuine free provider only when a no-billing setup is confirmed.
- Build real LangGraph victim agents.
- Build Inbox Assistant and Research Agent for Release 1.
- Add Arize Phoenix tracing.
- Implement actual Spotlighting, Prompt Guard 2, and Output Link Filter behavior.
- Recreate the first attacks as controlled lab experiments.
- Collect repeated experiment data and calculate real attack-success and false-positive rates.
- Add the remaining victim apps and attack cases.
- Generate the planned attack variation dataset.
- Train and compare the fine-tuned DeBERTa detector.
- Add the Guardian Agent and remaining defenses.
- Map validated scenarios to OWASP, MITRE, and agentic standards.
- Test datasets and publish reproducible results.
- Add deployment configuration for Vercel and Render.
- Produce the report, blog, and demo video.

### Next session
- Continue Release 1 in small milestones rather than building every future feature at once.
- Start with repository creation and account setup.
- Use the live Gemini exercise only after a local key is available and the provider tier is confirmed free.
- Add one real victim app and one real replay path behind tested safety controls.

## 2026-12-12 — Milestone plan integration

### Done
- Reviewed the complete pasted AttackReplay milestone specification.
- Replaced the context file with a concise current-state project context.
- Added `docs/MILESTONES.md` with the master rules, milestone 2A–4D sequence,
  report format, and exact primary commit-message patterns.
- Added an explicit `MODE=mock|real` configuration boundary.
- Real mode now fails fast with a clear error because no real agent milestone
  has been implemented; accidental live execution cannot start in that mode.
- Updated README run documentation for the mock-only launch mode.
- Confirmed that no user account, API key, GitHub repository, Hugging Face
  model access, or Colab runtime setup was performed.

### Next milestone
- **2A — Accounts + first live Gemini call**
- It remains blocked until the user confirms access and a genuinely free,
  no-billing Gemini setup.

## 2026-12-12 — Local environment file

### Done
- Added `.env.example` for Gemini, Groq, Hugging Face, model, and mode settings.
- Added a local `.env` file for secrets.
- Added `.env` and `.env.*` ignore rules, with `.env.example` explicitly allowed.
- Added `python-dotenv` loading to `scripts/first_call.py` and the FastAPI backend.
- Updated README instructions for copying the template and keeping keys out of Git.

### Safety
- The local `.env` currently contains no API-key values.
- No real secret should be pasted into chat or source-control history.

## 2026-12-12 — Groq key loading

### Done
- Added `scripts/groq_call.py` with `python-dotenv` loaded at module start.
- Added `GROQ_API_KEY` lookup through `os.environ.get("GROQ_API_KEY")`.
- Kept the OpenAI-compatible Groq endpoint at
  `https://api.groq.com/openai/v1`.
- Added `openai>=1.0,<2` and retained `python-dotenv>=1.0,<2` in
  `requirements.txt`.
- Verified the script contains no literal key or Groq key prefix.
- Confirmed `.env` remains ignored and `.env.example` remains available for Git.

## 2026-12-12 — Gemini credential verification

### Executed
- Ran the backend pytest suite: 3 tests passed.
- Ran frontend ESLint: passed.
- Ran the Next.js production build: passed.
- Started the FastAPI server on loopback and verified `GET /api/health`.
- Ran `scripts/first_call.py` against Gemini using the key from `.env`.

### Result
- Google rejected the configured Gemini key with HTTP 400 `API_KEY_INVALID`.
- The Groq key is empty, so the Groq live-call exercise was not run.
- The application remains in mock mode and made no real tool or agent calls.
- A secret-safe execution record was created in `docs/RUN_LOG.txt`.
