# AttackReplay Project Context

## Master rules

You are working on AttackReplay, a local-only AI security research project.

1. Read this file and [PROGRESS_LOG.md](./PROGRESS_LOG.md) first.
2. Stay free: no paid tools, credit cards, or billing requirements.
3. Keep mock mode working; real mode is additive.
4. Use fake data only. Never make real outbound requests or execute real tools/code.
5. Commit after each completed milestone with a clear message.
6. Update [PROGRESS_LOG.md](./PROGRESS_LOG.md) after each milestone.
7. Explain what changed and why in simple words.
8. Flag skill gaps directly.
9. If a free tier changes or requires billing, suggest a free alternative.

## Current status

The deterministic safe-mock prototype is built:

- FastAPI backend
- Next.js and React frontend
- Single-page lab with five incident-inspired, four-step mock replays
- Six synthetic scenarios in the backend catalog
- Six simulated defense toggles
- SQLite replay history
- Unlimited local simulation attempts with individual and bulk history deletion
- Defense success percentages calculated from matching local mock runs and
  clearly distinguished from real-world measurements
- Backend tests
- Frontend lint and production build

Not yet built:

- Live provider calls inside the application
- LangGraph agents
- Arize Phoenix tracing
- Real defense models
- Attack datasets or real-world measured attack rates
- Final dashboard results backed by real experiments
- Deployment

The standalone `scripts/first_call.py` cache exercise exists, but no real API call or key
is configured. No GitHub, Hugging Face, or Colab setup has been completed.

The next milestone is **2A: accounts + first live Gemini call**. It is blocked
until the user provides account access and a free, no-billing API key setup.

## Project

AttackReplay recreates real-world AI attacks in a fake, local lab to measure why
they work and build defenses that stop them.

### Victim apps

| App | What it does | Attack |
| --- | --- | --- |
| Inbox Assistant | Reads synthetic email and fake files | EchoLeak |
| Code Review Bot | Reviews a fake PR and simulated test result | Comment and Control |
| Research Agent | Reads synthetic saved pages | Fake trading site |
| Personal Assistant | Stores synthetic memory | Memory poisoning |
| Settings Manager | Reads synthetic instruction files | Amazon Q |

### Defenses

- Spotlighting
- Prompt Guard 2
- Guardian Agent
- Output Link Filter
- Least Privilege
- Human Approval

### Tech stack

- Main LLM: free open model or Gemini free tier
- Agent framework: LangGraph
- Memory/RAG: ChromaDB and sentence-transformers
- Tracing: Arize Phoenix
- Backend: FastAPI, Pydantic, SQLite
- Frontend: Next.js, React, TypeScript, Tailwind
- Visual tracing: CSS-based replay steps
- Hosting: Vercel and Render
- Code: GitHub

### Safety rules

- Fake data only.
- No real attacker server or outbound network.
- Simulated tools only.
- No real file changes or code execution.
- Unlimited local simulation attempts.
- Label all research output clearly.

### Datasets

- NVIDIA Nemotron IPI v1: CC BY 4.0, 1,272 records
- AgentDrift: CC BY 4.0, 12,536 trajectories
- Repo-file IPI Dataset: Apache 2.0, 5,671 samples
- Generated AttackReplay dataset: approximately 1,000 samples

### Standards

Map validated findings to:

- OWASP Top 10 for LLM Applications
- OWASP Top 10 for Agentic Applications
- MITRE ATLAS

## Release timeline

### Release 1

| Month | Work |
| --- | --- |
| 1 | LLM basics, caching, prompt engineering, embeddings, LangGraph |
| 2 | Inbox Assistant, Research Agent, Phoenix tracing |
| 3 | EchoLeak-style and fake-trading-site-style attacks, 50 runs each |
| 4 | Spotlighting, Output Link Filter, Prompt Guard 2, comparison |

Deliverable: repository plus a LinkedIn post about the EchoLeak-style result.

### Release 2

| Month | Work |
| --- | --- |
| 5 | Code Review Bot and Personal Assistant |
| 6 | Comment and Control, Manus, memory poisoning, Amazon Q |
| 7 | Generate approximately 1,000 variations |
| 8 | OWASP/MITRE mapping and NVIDIA Nemotron IPI validation |

Deliverable: blog post explaining which attacks remain easiest to reproduce.

### Release 3

| Month | Work |
| --- | --- |
| 9 | Fine-tune DeBERTa-v3 |
| 10 | Guardian Agent, least privilege, human approval |
| 11 | Full repeated experiment and results table |
| 12 | Dashboard, report, demo video, deployment |

## Milestones

Use [MILESTONES.md](./MILESTONES.md) for the complete prompt and report format.

The sequence is:

1. 2A - Accounts and first live Gemini call
2. 2B - Real Inbox Assistant and Phoenix
3. 2C - EchoLeak-style baseline
4. 2D - Spotlighting and link filtering
5. 3A - Code Review Bot and Personal Assistant
6. 3B - Remaining real attack baselines
7. 3C - Generate attack variations
8. 3D - Public dataset validation
9. 4A - Fine-tune DeBERTa
10. 4B - Guardian Agent
11. 4C - Full experiment
12. 4D - Dashboard, report, and deployment

## Roles

- AI Engineer / GenAI Engineer
- AI Security Engineer / AI Red Team Engineer
- AI Evaluation Engineer / Trust and Safety
- Software Engineer II for GenAI/Agentic teams
