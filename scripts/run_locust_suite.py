import csv
import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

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
    rows = []
    with open(csv_path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            rows.append(row)
    return rows


def main():
    reset_db()
    server = start_server()
    all_runs = []
    try:
        for users, spawn in LEVELS:
            for run_idx in range(1, REPEATS + 1):
                reset_db()
                prefix = PERF_DIR / f"u{users}_r{run_idx}"
                log_file = PERF_DIR / f"u{users}_r{run_idx}.log"
                cmd = [
                    sys.executable, "-m", "locust",
                    "-f", str(ROOT / "tests" / "performance" / "locustfile.py"),
                    "--host", HOST,
                    "--headless",
                    "-u", str(users),
                    "-r", str(spawn),
                    "-t", DURATION,
                    "--csv", str(prefix),
                    "--only-summary",
                ]
                print(f"[locust] Running u={users}, r={run_idx}/{REPEATS}...")
                res = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True)
                log_file.write_text(res.stdout + "\n" + res.stderr, encoding="utf-8")

                stats_rows = parse_stats_csv(Path(f"{prefix}_stats.csv"))
                agg = next((r for r in stats_rows if r.get("Name") == "Aggregated"), None)
                if agg:
                    req_cnt = int(agg["Request Count"])
                    fail_cnt = int(agg["Failure Count"])
                    err_rate = (fail_cnt / req_cnt * 100.0) if req_cnt > 0 else 0.0
                    all_runs.append({
                        "users": users,
                        "run": run_idx,
                        "requests": req_cnt,
                        "failures": fail_cnt,
                        "error_rate_pct": round(err_rate, 3),
                        "rps": round(float(agg["Requests/s"]), 2),
                        "p50_ms": float(agg["50%"]),
                        "p95_ms": float(agg["95%"]),
                        "p99_ms": float(agg["99%"]),
                        "endpoints": {
                            r["Name"]: {
                                "requests": int(r["Request Count"]),
                                "failures": int(r["Failure Count"]),
                                "rps": round(float(r["Requests/s"]), 2),
                                "p95_ms": float(r["95%"]),
                            }
                            for r in stats_rows if r.get("Name") != "Aggregated"
                        }
                    })
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except Exception:
            server.kill()

    summary = {}
    for users, _ in LEVELS:
        lvl_runs = [r for r in all_runs if r["users"] == users]
        summary[str(users)] = {
            "runs": len(lvl_runs),
            "avg_requests": round(sum(r["requests"] for r in lvl_runs) / len(lvl_runs), 1),
            "avg_rps": round(sum(r["rps"] for r in lvl_runs) / len(lvl_runs), 2),
            "avg_p95_ms": round(sum(r["p95_ms"] for r in lvl_runs) / len(lvl_runs), 1),
            "avg_error_rate_pct": round(sum(r["error_rate_pct"] for r in lvl_runs) / len(lvl_runs), 3),
        }

    (PERF_DIR / "summary.json").write_text(
        json.dumps({"summary": summary, "runs": all_runs}, indent=2),
        encoding="utf-8",
    )

    # Generate comparison chart (p95 & throughput across 1, 10, 30 users)
    lvls = [str(u) for u, _ in LEVELS]
    p95_vals = [summary[l]["avg_p95_ms"] for l in lvls]
    rps_vals = [summary[l]["avg_rps"] for l in lvls]
    err_vals = [summary[l]["avg_error_rate_pct"] for l in lvls]

    fig, axes = plt.subplots(1, 3, figsize=(13, 4.2))
    axes[0].bar(lvls, p95_vals, color=["#2b6cb0", "#3182ce", "#e53e3e"])
    axes[0].set_title("Mean p95 Response Time (ms)")
    axes[0].set_xlabel("Concurrent Users")
    axes[0].set_ylabel("ms")

    axes[1].bar(lvls, rps_vals, color=["#2f855a", "#38a169", "#48bb78"])
    axes[1].set_title("Mean Throughput (req/s)")
    axes[1].set_xlabel("Concurrent Users")
    axes[1].set_ylabel("req/s")

    axes[2].bar(lvls, err_vals, color=["#4a5568", "#718096", "#a0aec0"])
    axes[2].set_title("Mean Error Rate (%)")
    axes[2].set_xlabel("Concurrent Users")
    axes[2].set_ylabel("%")
    axes[2].set_ylim(0, max(2.0, max(err_vals) + 0.5))

    fig.suptitle("Elshaboury Events — Locust Performance Comparison (3 Runs per Level)")
    plt.tight_layout()
    plt.savefig(PERF_DIR / "performance_comparison.png", dpi=150)
    print("[locust] Summary:", json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
