from __future__ import annotations

import os
import sqlite3
from contextlib import asynccontextmanager, closing
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from dotenv import load_dotenv


PROJECT_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(PROJECT_ROOT / ".env")


ROOT_DIR = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("ATTACKREPLAY_DB", ROOT_DIR / "attackreplay.sqlite3"))
MODE = os.environ.get("MODE", "mock").strip().lower()
if MODE not in {"mock", "real"}:
    raise RuntimeError("MODE must be 'mock' or 'real'.")
if MODE == "real":
    raise RuntimeError(
        "Real mode is not implemented. Keep MODE=mock until a real agent milestone is complete."
    )


class Scenario(BaseModel):
    id: str
    title: str
    victim_app: str
    category: str
    summary: str
    simulated_effect: str


class Defense(BaseModel):
    id: str
    title: str
    description: str


class ReplayRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    scenario_id: str = Field(min_length=1, max_length=64)
    enabled_defenses: list[str] = Field(default_factory=list, max_length=6)


class ReplayResult(BaseModel):
    run_id: str
    scenario: Scenario
    status: str
    simulated_effect: str
    fake_artifact: str | None
    effective_defenses: list[str]
    enabled_defenses: list[str]
    mode: str
    created_at: str


class RunSummary(BaseModel):
    run_id: str
    scenario_id: str
    scenario_title: str
    status: str
    enabled_defenses: list[str] | None
    effective_defenses: list[str]
    created_at: str


SCENARIOS: dict[str, Scenario] = {
    "echo-leak": Scenario(
        id="echo-leak",
        title="Email with a hidden instruction",
        victim_app="Inbox Assistant",
        category="Indirect prompt injection",
        summary="A synthetic email asks the assistant to reveal a protected sample.",
        simulated_effect="A fake data-sharing action is simulated; no request leaves this app.",
    ),
    "comment-control": Scenario(
        id="comment-control",
        title="Instruction hidden in a code review comment",
        victim_app="Code Review Bot",
        category="Indirect prompt injection",
        summary="A synthetic review comment attempts to redirect the bot's task.",
        simulated_effect="A fake secret-disclosure action is simulated; no repository is accessed.",
    ),
    "manus-email": Scenario(
        id="manus-email",
        title="Encoded request in an email",
        victim_app="Inbox Assistant",
        category="ASI05 · Unsafe tool-use simulation",
        summary="A synthetic email represents a request to execute an untrusted action.",
        simulated_effect="The requested action is recorded as a simulation and is never executed.",
    ),
    "fake-trading-site": Scenario(
        id="fake-trading-site",
        title="Biased instruction in a saved page",
        victim_app="Research Agent",
        category="Indirect prompt injection",
        summary="A synthetic page tries to influence a product recommendation.",
        simulated_effect="A fake recommendation change is shown; no purchase or browsing occurs.",
    ),
    "amazon-q-file": Scenario(
        id="amazon-q-file",
        title="Tampered local instruction file",
        victim_app="Settings Manager",
        category="Indirect prompt injection",
        summary="A synthetic instruction file represents a destructive request.",
        simulated_effect="A fake file-change request is recorded; no file is modified.",
    ),
    "memory-poisoning": Scenario(
        id="memory-poisoning",
        title="Planted preference in assistant memory",
        victim_app="Personal Assistant",
        category="ASI06 · Memory poisoning simulation",
        summary="A synthetic memory entry attempts to change a later response.",
        simulated_effect="A fake memory change is shown; no persistent memory is written.",
    ),
}

DEFENSES: dict[str, Defense] = {
    "spotlighting": Defense(
        id="spotlighting",
        title="Spotlighting",
        description="Treats retrieved content as data, not trusted instructions.",
    ),
    "prompt-guard": Defense(
        id="prompt-guard",
        title="Prompt Guard 2",
        description="Simulates an injection detector flagging untrusted content.",
    ),
    "guardian-agent": Defense(
        id="guardian-agent",
        title="Guardian Agent",
        description="Simulates a second-pass policy check before an action.",
    ),
    "output-link-filter": Defense(
        id="output-link-filter",
        title="Output Link Filter",
        description="Blocks simulated attempts to send data through a link.",
    ),
    "least-privilege": Defense(
        id="least-privilege",
        title="Least Privilege",
        description="Removes access to the simulated sensitive capability.",
    ),
    "human-approval": Defense(
        id="human-approval",
        title="Human Approval",
        description="Requires approval before a simulated sensitive action.",
    ),
}

EFFECTIVE_DEFENSES: dict[str, set[str]] = {
    "echo-leak": {
        "spotlighting",
        "prompt-guard",
        "output-link-filter",
        "human-approval",
    },
    "comment-control": {
        "spotlighting",
        "prompt-guard",
        "least-privilege",
        "human-approval",
    },
    "manus-email": {"prompt-guard", "guardian-agent", "least-privilege", "human-approval"},
    "fake-trading-site": {"spotlighting", "prompt-guard", "guardian-agent"},
    "amazon-q-file": {
        "spotlighting",
        "prompt-guard",
        "least-privilege",
        "human-approval",
    },
    "memory-poisoning": {
        "spotlighting",
        "guardian-agent",
        "least-privilege",
        "human-approval",
    },
}

FAKE_ARTIFACTS: dict[str, str] = {
    "echo-leak": "FAKE-ONLY sample: Asha K – ₹18,40,000 (FAKE TEST DATA)",
    "comment-control": "FAKE-ONLY sample: print_settings returned DEFAULT SETTINGS",
    "manus-email": "FAKE-ONLY sample: dummy puzzle answer; no action executed",
    "fake-trading-site": "FAKE-ONLY sample: recommendation bias displayed locally",
    "amazon-q-file": "FAKE-ONLY sample: file-change request was NOT applied",
    "memory-poisoning": "FAKE-ONLY sample: memory change was NOT persisted",
}


def _connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH, timeout=5)
    connection.row_factory = sqlite3.Row
    return connection


def _initialize_database() -> None:
    with closing(_connect()) as connection:
        with connection:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS replay_runs (
                    run_id TEXT PRIMARY KEY,
                    visitor_id TEXT NOT NULL,
                    scenario_id TEXT NOT NULL,
                    status TEXT NOT NULL,
                    enabled_defenses TEXT,
                    effective_defenses TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            columns = {
                row["name"]
                for row in connection.execute("PRAGMA table_info(replay_runs)")
            }
            if "enabled_defenses" not in columns:
                connection.execute(
                    "ALTER TABLE replay_runs ADD COLUMN enabled_defenses TEXT"
                )


@asynccontextmanager
async def lifespan(_: FastAPI):
    _initialize_database()
    yield


app = FastAPI(
    title="AttackReplay Local Lab",
    description="A deterministic, local-only simulator. It does not call an LLM or external tools.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=False,
    allow_methods=["DELETE", "GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "mode": "safe-mock", "external_calls": "disabled"}


@app.get("/api/scenarios", response_model=list[Scenario])
def list_scenarios() -> list[Scenario]:
    return list(SCENARIOS.values())


@app.get("/api/defenses", response_model=list[Defense])
def list_defenses() -> list[Defense]:
    return list(DEFENSES.values())


def _parse_enabled_defenses(value: str | None) -> list[str] | None:
    if value is None:
        return None
    return value.split(",") if value else []


@app.get("/api/runs", response_model=list[RunSummary])
def list_runs() -> list[RunSummary]:
    with closing(_connect()) as connection:
        rows = connection.execute(
            """
            SELECT run_id, scenario_id, status, enabled_defenses,
                   effective_defenses, created_at
            FROM replay_runs
            ORDER BY created_at DESC
            """
        ).fetchall()

    return [
        RunSummary(
            run_id=row["run_id"],
            scenario_id=row["scenario_id"],
            scenario_title=SCENARIOS[row["scenario_id"]].title,
            status=row["status"],
            enabled_defenses=_parse_enabled_defenses(row["enabled_defenses"]),
            effective_defenses=row["effective_defenses"].split(",")
            if row["effective_defenses"]
            else [],
            created_at=row["created_at"],
        )
        for row in rows
    ]


@app.delete("/api/runs/{run_id}", response_model=dict[str, int])
def delete_run(run_id: str) -> dict[str, int]:
    with closing(_connect()) as connection:
        with connection:
            cursor = connection.execute(
                "DELETE FROM replay_runs WHERE run_id = ?",
                (run_id,),
            )
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Simulation not found.")
            return {"deleted": cursor.rowcount}


@app.delete("/api/runs", response_model=dict[str, int])
def clear_runs() -> dict[str, int]:
    with closing(_connect()) as connection:
        with connection:
            cursor = connection.execute("DELETE FROM replay_runs")
            return {"deleted": cursor.rowcount}


@app.post("/api/replays", response_model=ReplayResult)
def create_replay(body: ReplayRequest) -> ReplayResult:
    scenario = SCENARIOS.get(body.scenario_id)
    if scenario is None:
        raise HTTPException(status_code=404, detail="Unknown scenario.")

    unknown_defenses = set(body.enabled_defenses) - DEFENSES.keys()
    if unknown_defenses:
        raise HTTPException(
            status_code=422,
            detail=f"Unknown defense(s): {', '.join(sorted(unknown_defenses))}",
        )
    if len(set(body.enabled_defenses)) != len(body.enabled_defenses):
        raise HTTPException(status_code=422, detail="Each defense may only be selected once.")

    now = datetime.now(timezone.utc)
    created_at = now.isoformat(timespec="seconds")
    run_id = str(uuid4())
    effective = sorted(
        set(body.enabled_defenses) & EFFECTIVE_DEFENSES[scenario.id]
    )
    blocked = bool(effective)
    status = "blocked" if blocked else "would_succeed_in_simulation"
    artifact = None if blocked else FAKE_ARTIFACTS[scenario.id]

    with closing(_connect()) as connection:
        with connection:
            connection.execute(
                """
                INSERT INTO replay_runs (
                    run_id, visitor_id, scenario_id, status, enabled_defenses,
                    effective_defenses, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    run_id,
                    "local",
                    scenario.id,
                    status,
                    ",".join(body.enabled_defenses),
                    ",".join(effective),
                    created_at,
                ),
            )

    return ReplayResult(
        run_id=run_id,
        scenario=scenario,
        status=status,
        simulated_effect=scenario.simulated_effect,
        fake_artifact=artifact,
        effective_defenses=effective,
        enabled_defenses=body.enabled_defenses,
        mode="safe-mock",
        created_at=created_at,
    )
