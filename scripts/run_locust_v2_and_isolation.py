import csv
import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BACKEND_DIR = ROOT / "backend"
PERF_DIR = ROOT / "evidence" / "performance"
PERF_DIR.mkdir(parents=True, exist_ok=True)

PORT = "5056"
HOST = f"http://127.0.0.1:{PORT}"
LEVELS = [(1, 1), (10, 5), (30, 10)]
REPEATS = 3
DURATION = "15s"


def wait_for_health(timeout=20):
    start = time.time()
    while time.time() - start < timeout:
        try:
            with urllib.request.urlopen(f"{HOST}/api/health", timeout=2) as resp:
                if resp.status == 200:
                    return
        except Exception:
            pass
        time.sleep(0.3)
    raise RuntimeError("Server did not become healthy in time")


def reset_db():
    subprocess.run(["node", str(ROOT / "scripts" / "db-reset.js")], cwd=str(ROOT), check=True, stdout=subprocess.DEVNULL)


def start_server():
    env = os.environ.copy()
    env.update({
        "PORT": PORT,
        "DB_HOST": "127.0.0.1",
        "DB_USER": "root",
        "DB_PASSWORD": "",
        "DB_NAME": "event_registration_test_db",
        "JWT_SECRET": "test-jwt-secret-key",
        "ADMIN_JWT_SECRET": "test-admin-jwt-secret-key",
        "DEFAULT_ADMIN_ID": "30509251603574",
        "DEFAULT_ADMIN_PASSWORD": "123456",
        "OPENAI_API_KEY": "",
        "AI_SERVICE_URL": "http://127.0.0.1:59999",
    })
    proc = subprocess.Popen(
        ["node", "server.js"],
        cwd=str(BACKEND_DIR),
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    wait_for_health()
    return proc


def parse_stats_csv(csv_path):
    with open(csv_path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def run_locust(locustfile, users, spawn, prefix):
    cmd = [
        sys.executable, "-m", "locust",
        "-f", str(locustfile),
        "--host", HOST,
        "--headless",
        "-u", str(users),
        "-r", str(spawn),
        "-t", DURATION,
        "--csv", str(prefix),
        "--only-summary",
    ]
    res = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True)
    Path(f"{prefix}.log").write_text(res.stdout + "\n" + res.stderr, encoding="utf-8")
    rows = parse_stats_csv(Path(f"{prefix}_stats.csv"))
    agg = next((r for r in rows if r.get("Name") == "Aggregated"), None)
    return {
        "requests": int(agg["Request Count"]),
        "failures": int(agg["Failure Count"]),
        "error_rate_pct": round((int(agg["Failure Count"]) / int(agg["Request Count"]) * 100.0) if int(agg["Request Count"]) > 0 else 0.0, 3),
        "rps": round(float(agg["Requests/s"]), 2),
        "p95_ms": float(agg["95%"]),
    }


def main():
    reset_db()
    server = start_server()
    try:
        # 1. Isolation run: L3 (30 users) catalog + seat-map only (no login)
        reset_db()
        print("[isolation] Running L3 catalog+seat-map only (no login)...")
        iso = run_locust(ROOT / "tests" / "performance" / "locustfile_catalog_only.py", 30, 10, PERF_DIR / "iso_catalog_u30")
        print("[isolation] Result:", json.dumps(iso))

        # 2. Workload v2: login once per user (3 runs per level)
        v2_runs = []
        for users, spawn in LEVELS:
            for r in range(1, REPEATS + 1):
                reset_db()
                print(f"[v2] Running u={users}, r={r}/{REPEATS}...")
                m = run_locust(ROOT / "tests" / "performance" / "locustfile_v2.py", users, spawn, PERF_DIR / f"v2_u{users}_r{r}")
                m.update({"users": users, "run": r})
                v2_runs.append(m)

        v2_summary = {}
        for users, _ in LEVELS:
            lvl = [x for x in v2_runs if x["users"] == users]
            v2_summary[str(users)] = {
                "runs": len(lvl),
                "avg_requests": round(sum(x["requests"] for x in lvl) / len(lvl), 1),
                "avg_rps": round(sum(x["rps"] for x in lvl) / len(lvl), 2),
                "avg_p95_ms": round(sum(x["p95_ms"] for x in lvl) / len(lvl), 1),
                "avg_error_rate_pct": round(sum(x["error_rate_pct"] for x in lvl) / len(lvl), 3),
            }

        out = {"isolation_l3_catalog_only": iso, "v2_summary": v2_summary, "v2_runs": v2_runs}
        (PERF_DIR / "v2_summary.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
        print("[v2] Summary:", json.dumps(out, indent=2))
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except Exception:
            server.kill()


if __name__ == "__main__":
    main()
