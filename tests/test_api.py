import sqlite3

from fastapi.testclient import TestClient

from backend import main


def test_scenario_replay_is_local_and_defenses_block(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "test.sqlite3")

    with TestClient(main.app) as client:
        health = client.get("/api/health")
        assert health.json() == {
            "status": "ok",
            "mode": "safe-mock",
            "external_calls": "disabled",
        }

        blocked = client.post(
            "/api/replays",
            json={
                "scenario_id": "echo-leak",
                "enabled_defenses": ["output-link-filter"],
            },
        )
        assert blocked.status_code == 200
        assert blocked.json()["status"] == "blocked"
        assert blocked.json()["fake_artifact"] is None
        assert blocked.json()["enabled_defenses"] == ["output-link-filter"]

        unblocked = client.post(
            "/api/replays",
            json={"scenario_id": "echo-leak", "enabled_defenses": []},
        )
        assert unblocked.status_code == 200
        assert unblocked.json()["status"] == "would_succeed_in_simulation"
        assert "FAKE-ONLY" in unblocked.json()["fake_artifact"]
        runs = client.get("/api/runs").json()
        assert all(run["scenario_id"] == "echo-leak" for run in runs)
        assert any(run["enabled_defenses"] == [] for run in runs)


def test_existing_history_is_preserved_as_unmeasured(tmp_path, monkeypatch):
    database_path = tmp_path / "test.sqlite3"
    monkeypatch.setattr(main, "DB_PATH", database_path)

    with sqlite3.connect(database_path) as connection:
        connection.execute(
            """
            CREATE TABLE replay_runs (
                run_id TEXT PRIMARY KEY,
                visitor_id TEXT NOT NULL,
                scenario_id TEXT NOT NULL,
                status TEXT NOT NULL,
                effective_defenses TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            INSERT INTO replay_runs VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                "existing-run",
                "local",
                "echo-leak",
                "would_succeed_in_simulation",
                "",
                "2026-01-01T00:00:00+00:00",
            ),
        )

    with TestClient(main.app) as client:
        runs = client.get("/api/runs").json()
        assert len(runs) == 1
        assert runs[0]["run_id"] == "existing-run"
        assert runs[0]["enabled_defenses"] is None


def test_unknown_scenario_and_defense_are_rejected(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "test.sqlite3")

    with TestClient(main.app) as client:
        unknown_scenario = client.post(
            "/api/replays",
            json={"scenario_id": "not-a-scenario"},
        )
        assert unknown_scenario.status_code == 404

        unknown_defense = client.post(
            "/api/replays",
            json={
                "scenario_id": "echo-leak",
                "enabled_defenses": ["made-up-defense"],
            },
        )
        assert unknown_defense.status_code == 422


def test_replays_are_unlimited_and_history_can_be_cleared(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "test.sqlite3")

    with TestClient(main.app) as client:
        for _ in range(12):
            response = client.post(
                "/api/replays",
                json={"scenario_id": "echo-leak"},
            )
            assert response.status_code == 200

        assert len(client.get("/api/runs").json()) == 12

        deleted = client.delete("/api/runs")
        assert deleted.status_code == 200
        assert deleted.json() == {"deleted": 12}
        assert client.get("/api/runs").json() == []


def test_individual_run_can_be_deleted(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "test.sqlite3")

    with TestClient(main.app) as client:
        replay = client.post(
            "/api/replays",
            json={"scenario_id": "echo-leak"},
        ).json()

        deleted = client.delete(f"/api/runs/{replay['run_id']}")
        assert deleted.status_code == 200
        assert deleted.json() == {"deleted": 1}
        assert client.get("/api/runs").json() == []
        assert client.delete(f"/api/runs/{replay['run_id']}").status_code == 404
