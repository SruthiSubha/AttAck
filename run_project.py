import socket
import subprocess
import sys
import time
import urllib.request
import webbrowser
from pathlib import Path


ROOT = Path(__file__).resolve().parent
WEB = ROOT / "web"
FRONTEND_URL = "http://localhost:3000"
BACKEND_URL = "http://127.0.0.1:8001"


def port_is_open(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as connection:
        connection.settimeout(0.25)
        return connection.connect_ex(("127.0.0.1", port)) == 0


def wait_for_url(url: str, timeout_seconds: int = 30) -> bool:
    deadline = time.monotonic() + timeout_seconds
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1) as response:
                if response.status < 400:
                    return True
        except Exception:
            time.sleep(0.25)
    return False


def python_executable() -> str:
    candidates = (
        ROOT / ".venv" / "Scripts" / "python.exe",
        ROOT / ".venv" / "bin" / "python",
        ROOT / ".venv-1" / "Scripts" / "python.exe",
        ROOT / ".venv-1" / "bin" / "python",
    )
    for candidate in candidates:
        if candidate.exists():
            return str(candidate)
    return sys.executable


def stop_process(process: subprocess.Popen | None) -> None:
    if process is None or process.poll() is not None:
        return
    process.terminate()
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        process.kill()


def main() -> int:
    processes: list[subprocess.Popen] = []
    backend_managed = False
    frontend_managed = False

    if not port_is_open(8001):
        print("Starting backend...", flush=True)
        backend = subprocess.Popen(
            [
                python_executable(),
                "-m",
                "uvicorn",
                "backend.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                "8001",
            ],
            cwd=ROOT,
        )
        processes.append(backend)
        backend_managed = True
    else:
        print("Backend already running on port 8001.", flush=True)

    if not port_is_open(3000):
        print("Starting frontend...", flush=True)
        npm = "npm.cmd" if sys.platform == "win32" else "npm"
        frontend = subprocess.Popen([npm, "run", "dev"], cwd=WEB)
        processes.append(frontend)
        frontend_managed = True
    else:
        print("Frontend already running on port 3000.", flush=True)

    try:
        backend_ready = port_is_open(8001) or wait_for_url(
            f"{BACKEND_URL}/api/health"
        )
        frontend_ready = port_is_open(3000) or wait_for_url(FRONTEND_URL)

        if not backend_ready:
            print("Backend did not become ready. Check the terminal output.", flush=True)
        if not frontend_ready:
            print("Frontend did not become ready. Check the terminal output.", flush=True)
        if backend_ready and frontend_ready:
            print(f"AttackReplay is running at {FRONTEND_URL}", flush=True)
            webbrowser.open(FRONTEND_URL)

        if backend_ready or frontend_ready:
            print("Press Ctrl+C to stop the project.", flush=True)
            while all(process.poll() is None for process in processes) or not processes:
                time.sleep(0.5)
        else:
            return 1
    except KeyboardInterrupt:
        print("\nStopping AttackReplay...")
    finally:
        if frontend_managed:
            stop_process(processes[-1] if processes else None)
        if backend_managed:
            stop_process(processes[0] if processes else None)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
