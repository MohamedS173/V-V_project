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


def post_json(path, payload):
    req = urllib.request.Request(
        f"{HOST}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode("utf-8"))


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


def main():
    reset_db()
    server = start_server()
    v3_runs = []
    try:
        for users, spawn in LEVELS:
            for r in range(1, REPEATS + 1):
                reset_db()
                # Warm-up login excluded from Locust measurement window
                user_tok = post_json("/api/auth/login", {"username": "attendee@test.local", "password": "Test@1234"}).get("token", "")
                adm_tok = post_json("/api/Admin/auth/login", {"adminId": "30509251603574", "password": "123456"}).get("token", "")

                env = os.environ.copy()
                env["LOCUST_USER_TOKEN"] = user_tok
                env["LOCUST_ADMIN_TOKEN"] = adm_tok

                prefix = PERF_DIR / f"v3_u{users}_r{r}"
                cmd = [
                    sys.executable, "-m", "locust",
                    "-f", str(ROOT / "tests" / "performance" / "locustfile_v3.py"),
                    "--host", HOST,
                    "--headless",
                    "-u", str(users),
                    "-r", str(spawn),
                    "-t", DURATION,
                    "--csv", str(prefix),
                    "--only-summary",
                ]
                print(f"[v3] Running u={users}, r={r}/{REPEATS}...")
                res = subprocess.run(cmd, cwd=str(ROOT), env=env, capture_output=True, text=True)
                Path(f"{prefix}.log").write_text(res.stdout + "\n" + res.stderr, encoding="utf-8")
                rows = parse_stats_csv(Path(f"{prefix}_stats.csv"))
                agg = next((x for x in rows if x.get("Name") == "Aggregated"), None)
                req_cnt = int(agg["Request Count"])
                fail_cnt = int(agg["Failure Count"])
                v3_runs.append({
                    "users": users,
                    "run": r,
                    "requests": req_cnt,
                    "failures": fail_cnt,
                    "error_rate_pct": round((fail_cnt / req_cnt * 100.0) if req_cnt > 0 else 0.0, 3),
                    "rps": round(float(agg["Requests/s"]), 2),
                    "p95_ms": float(agg["95%"]),
                })

        v3_summary = {}
        for users, _ in LEVELS:
            lvl = [x for x in v3_runs if x["users"] == users]
            v3_summary[str(users)] = {
                "runs": len(lvl),
                "avg_requests": round(sum(x["requests"] for x in lvl) / len(lvl), 1),
                "avg_rps": round(sum(x["rps"] for x in lvl) / len(lvl), 2),
                "avg_p95_ms": round(sum(x["p95_ms"] for x in lvl) / len(lvl), 1),
                "avg_error_rate_pct": round(sum(x["error_rate_pct"] for x in lvl) / len(lvl), 3),
            }

        out = {"v3_summary": v3_summary, "v3_runs": v3_runs}
        (PERF_DIR / "v3_summary.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
        print("[v3] Summary:", json.dumps(v3_summary, indent=2))
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except Exception:
            server.kill()


if __name__ == "__main__":
    main()
