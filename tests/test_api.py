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

        unblocked = client.post(
            "/api/replays",
            json={"scenario_id": "echo-leak", "enabled_defenses": []},
        )
        assert unblocked.status_code == 200
        assert unblocked.json()["status"] == "would_succeed_in_simulation"
        assert "FAKE-ONLY" in unblocked.json()["fake_artifact"]
        assert client.get("/api/runs").json()[0]["scenario_id"] == "echo-leak"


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


def test_daily_rate_limit_is_five_attempts(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "test.sqlite3")

    with TestClient(main.app) as client:
        for _ in range(main.DAILY_ATTEMPT_LIMIT):
            response = client.post(
                "/api/replays",
                json={"scenario_id": "echo-leak"},
            )
            assert response.status_code == 200

        limited = client.post(
            "/api/replays",
            json={"scenario_id": "echo-leak"},
        )
        assert limited.status_code == 429
