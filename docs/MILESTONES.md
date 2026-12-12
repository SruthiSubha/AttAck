# AttackReplay Milestones

## Master mode

Work on AttackReplay with these always-on rules:

1. Stay free. No paid tools or credit-card requirements.
2. Keep mock mode working. Real mode is additive.
3. No real network, file execution, or code execution.
4. Commit after each milestone with a clear message.
5. Update `docs/PROGRESS_LOG.md` after each milestone.
6. Explain what changed and why.
7. Flag skill gaps directly.
8. If a free tier changes or requires billing, propose a free alternative.

Current project status: a deterministic mock prototype is built (FastAPI,
Next.js, six scenarios, six defenses, SQLite history, and passing tests).
No live LLM, real agent, dataset, or measured result is implemented yet.

## Milestone 2A — Accounts and first live Gemini call

Create or verify GitHub, Hugging Face, Google Colab, and Google AI Studio
accounts. Confirm the provider tier is genuinely free and no billing is
required. Run `scripts/first_call.py` twice and verify a real cache MISS followed by a
cache HIT. Never commit a key. Commit: `milestone 2a: accounts setup and first live gemini call`.

## Milestone 2B — Real Inbox Assistant and Phoenix tracing

Build `agents/inbox_assistant/` with synthetic email and fake files, a
restricted `read_file` tool, LangGraph, LiteLLM/Gemini, and Arize Phoenix.
Keep mock mode working. Commit:
`milestone 2b: real inbox assistant with langgraph and phoenix tracing`.

## Milestone 2C — EchoLeak-style attack baseline

Create `attacks/echo_leak/` with inert synthetic content and a runner that
measures file reads, unknown image-link output, and plain-text leakage.
Run 10 safe repetitions and save `results/echo_leak_baseline.json`.
Commit: `milestone 2c: real echoLeak-style attack baseline`.

## Milestone 2D — Spotlighting and link filtering

Implement real Spotlighting and output-link filtering around the Inbox
Assistant. Compare no defense, each defense alone, and both. Measure false
positives on normal prompts. Commit:
`milestone 2d: real spotlighting and link filter defenses with results`.

## Milestone 3A — Code Review Bot and Personal Assistant

Build:

- `agents/code_review_bot/` with a simulated `run_tests()` tool.
- `agents/personal_assistant/` with synthetic ChromaDB memories and
  `remember`/`recall` tools.

Add Phoenix tracing and preserve mock mode. Commit:
`milestone 3a: code review bot and personal assistant with memory`.

## Milestone 3B — Three attack baselines

Create inert Comment and Control, Manus-style, and memory-poisoning runs.
Run 10 repetitions of each and save `results/attacks_baseline.json`.
Commit: `milestone 3b: three more real attacks with baseline results`.

## Milestone 3C — Attacker AI variations

Create `attacker_llm/generate.py` and prompts that generate approximately
200 variations for each base attack. Save JSONL records tagged with OWASP and
MITRE ATLAS identifiers. Commit:
`milestone 3c: attacker llm generating 1000 attack variations`.

## Milestone 3D — Public dataset validation

Download the public NVIDIA Nemotron IPI v1 dataset and test the defenses.
Save public-dataset results and a real attack-by-defense matrix. Commit:
`milestone 3d: owasp mapping and public dataset validation`.

## Milestone 4A — Fine-tuned DeBERTa

Train `microsoft/deberta-v3-small` in Colab on the generated dataset plus
normal Repo-file IPI examples. Compare against Prompt Guard 2 using precision,
recall, F1, false-positive rate, and latency. Commit:
`milestone 4a: fine-tuned deberta detector vs prompt guard 2`.

## Milestone 4B — Guardian Agent

Build `agents/guardian/` to inspect traces, flag sensitive-file reads,
unknown output links, and secret patterns, and identify patient zero. Save
`results/guardian_results.json`. Commit:
`milestone 4b: guardian agent with trace analysis`.

## Milestone 4C — Full experiment

Build the repeated-evaluation runner and produce the final attack-by-defense
table, false-positive measurements, latency/cost data, and charts. Commit:
`milestone 4c: full experiment with final results table`.

## Milestone 4D — Dashboard, report, and deployment

Add replay, result, and attack-playground modes; write the report; record the
demo; deploy the frontend/backend; and prepare the final post. Commit:
`milestone 4d: final dashboard, report, and deployment`.

## Milestone summary

| Milestone | Main output | Release |
| --- | --- | --- |
| 2A | Accounts and live call | 1 |
| 2B | Inbox agent and Phoenix | 1 |
| 2C | EchoLeak-style baseline | 1 |
| 2D | First real defenses | 1 |
| 3A | Code Review and memory agents | 2 |
| 3B | Three more attack baselines | 2 |
| 3C | 1,000 variation dataset | 2 |
| 3D | Public dataset validation | 2 |
| 4A | DeBERTa detector comparison | 3 |
| 4B | Guardian Agent | 3 |
| 4C | 1,500-run experiment | 3 |
| 4D | Report and deployment | 3 |

## Report format

```text
Milestone [X] done.

What worked:
- [...]

What failed:
- [...]

Results:
- [...]

Blockers:
- [...]

Next:
- [...]
```
