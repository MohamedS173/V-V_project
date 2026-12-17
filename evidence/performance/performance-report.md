# Performance Experiment Report (Locust)

**Acceptance Criteria:** [docs/performance-criteria.md](../../docs/performance-criteria.md) (defined before execution)  
**Workload:** [tests/performance/locustfile.py](../../tests/performance/locustfile.py)  
**Chart:** ![Performance Comparison](./performance_comparison.png)

---

## 1. Aggregate Results Across 3 Load Levels (3 Runs Each, 15s/run)

| Load Level | Mean Requests | Mean Throughput (req/s) | Mean p95 (ms) | Mean Error Rate (%) | Criteria Verdict |
|---|---|---|---|---|---|
| **L1 (1 user)** | `43.3` (`41, 47, 42`) | `3.23` | `130.0 ms` | `0.000%` | **MET** (p95 `130 <= 250–500 ms`, err `< 1%`) |
| **L2 (10 users)** | `284.0` (`283, 281, 288`) | `20.32` | `1633.3 ms` | `0.000%` | **PARTIAL MISS** — Throughput (`20.32 >= 20 req/s`) & Error Rate (`0% < 1%`) **MET**, but Aggregate p95 (`1633.3 ms > 400 ms`) **MISSED** |
| **L3 (30 users)** | `65.7` (`58, 84, 55`) | `4.67` | `9433.3 ms` | `0.000%` | **MISSED** — Aggregate p95 (`9433.3 ms > 800 ms`) **MISSED** and throughput collapsed (`4.67 req/s`) |

---

## 2. L2 (10 Users, Run 1) Per-Endpoint Breakdown vs. Criteria

| Endpoint Group | Observed p95 | Target p95 (L2) | Observed RPS | Target RPS (L2) | Verdict |
|---|---|---|---|---|---|
| `GET /api/events` | `260 ms` | `<= 250 ms` | `5.55` | `>= 10` (group) | **Slightly Missed** (`260 > 250 ms`), Group RPS `5.55 + 4.48 = 10.03 >= 10` **MET** |
| `GET /api/events/:id/seat-map` | `170 ms` | `<= 250 ms` | `4.48` | *(in group)* | **MET** |
| `POST /api/auth/login` | `340 ms` | `<= 500 ms` | `2.70` | `>= 3.0` | p95 **MET**, RPS `2.70` slightly below `3.0` |
| `GET /api/wallet` | `860 ms` | `<= 350 ms` | `2.99` | `>= 4` (group) | p95 **MISSED** (`860 > 350 ms`) |
| `GET /api/Admin/reports/revenue` | `520 ms` | `<= 350 ms` | `2.99` | *(in group)* | p95 **MISSED** (`520 > 350 ms`) |

*(Note: Initial `on_start` login bursts at L2 had p95 of `2200–2800 ms`, driving the aggregate L2 p95 up to `1400–1800 ms`.)*

---

## 3. Performance Analysis & Limitations

### 3.1 L3 (30 Users, Run 1) Per-Endpoint Breakdown
| Endpoint | Requests | RPS | p95 (ms) | Observation |
|---|---|---|---|---|
| `/api/auth/login [init]` | `30` | `2.13` | `8500 ms` | All 30 users hit `bcrypt` on startup |
| `/api/Admin/auth/login [init]` | `18` | `1.28` | `9500 ms` | 12/30 users did not finish `on_start` within 15s |
| `GET /api/events` | `4` | `0.28` | `3000 ms` | Starved by startup `bcrypt` + DB pool queue |
| `GET /api/events/:id/seat-map` | `2` | `0.14` | `3600 ms` | Starved by startup `bcrypt` + DB pool queue |
| `GET /api/wallet` | `3` | `0.21` | `3000 ms` | Starved by startup `bcrypt` + DB pool queue |
| `POST /api/auth/login` | `1` | `0.07` | `5600 ms` | Task-level login |

### 3.2 Workload & Bottleneck Analysis
1. **Does login (`bcrypt`) dominate?** **Yes.** Each `ElshabouryUser` logs in twice in `on_start()` (attendee + admin) and also runs `@task(2) login_user`. At L3 (`30` users, `10/s` spawn), ~60 `bcrypt` verifications fire in the first 3 seconds, saturating Node.js's 4-thread `libuv` pool (`8500–9500 ms` p95) and starving downstream `GET` tasks.
2. **DB Pool Contention:** `backend/config/database.js` sets `connectionLimit: 10`, which queues concurrent DB queries at 30 users (3× pool size).
3. **Short-Run (`15s`) & In-Flight Limitation:** Because `--run-time 15s` stops Locust without a grace `--stop-timeout`, in-flight requests still pending at `t=15s` (such as the 12 uncompleted `/api/Admin/auth/login [init]` calls in L3 Run 1) are not counted in completed totals, making L3 throughput appear even lower (`4.67 req/s`). A 60s+ steady-state run after warmup would better isolate steady-state `GET` throughput.
4. **Zero HTTP/DB Errors (`0.000%`):** No requests failed or timed out; pre-defined acceptance criteria in [docs/performance-criteria.md](../../docs/performance-criteria.md) remain unchanged.

---

## 4. Isolation & Workload v2 Results (Separate From v1)
*Note: Workload v1 results above and acceptance criteria in [docs/performance-criteria.md](../../docs/performance-criteria.md) remain untouched. Single-machine CPU contention (Locust + Node.js + MariaDB on one host) applies to all runs.*

### 4.1 L3 Catalog + Seat-Map Isolation (30 Users, No Login, 15s)
- **Result:** `1024` requests, **`78.1 req/s`**, **`p95 = 13.0 ms`**, **`0.000%` errors**.
- **Conclusion:** Proves `connectionLimit: 10` in `backend/config/database.js` is **not** the bottleneck; read endpoints handle 30 concurrent users at `13 ms` p95 when `bcryptjs` login bursts are absent.

### 4.2 Workload v2 (Login Once in `on_start`, No `@task` Login, 3 Runs/Level)
| Load Level | Mean Requests | Mean Throughput (req/s) | Mean p95 (ms) | Mean Error Rate (%) |
|---|---|---|---|---|
| **L1 (1 user)** | `46.0` (`47, 45, 46`) | `3.49` | `24.3 ms` | `0.000%` |
| **L2 (10 users)** | `255.3` (`262, 247, 257`) | `19.58` | `2466.7 ms` | `0.000%` |
| **L3 (30 users)** | `31.7` (`32, 30, 33`) | `2.82` | `9800.0 ms` | `0.000%` |

- **Interpretation:** Even with `@task` login removed, `on_start` still fires `30` user logins (`bcryptjs` 10 rounds, `110–156 ms` at 1 user) + `30` admin logins (`bcryptjs` 12 rounds, `355 ms` at 1 user) simultaneously, consuming `~14s` of single-thread pure-JS `bcryptjs` CPU time inside the `15s` window.

---

## 5. Steady-State Note, Limitations & Optional Improvements
- **Steady-State Note:** In short `15s` runs, the initial `on_start` login burst dominates the measurement window.
- **Test Environment Limitation:** Locust, the Node.js SUT server, and MariaDB all share one local workstation (CPU contention), and runs were `15s` each.
- **Optional Improvements (Report Only — Not Implemented):**
  1. Replace pure-JS `bcryptjs` with native C++ `bcrypt` (or worker-thread hashing) so password verification does not block the Node.js event loop under concurrent login bursts.
  2. Add rate limiting on `POST /api/auth/login` and `POST /api/Admin/auth/login` to protect against login-burst CPU exhaustion.

---

## 6. Workload v3 Steady-State Results (Pre-Authenticated Warm-Up Excluded, Separate Set)
*Pre-login tokens obtained during warm-up before the `15s` measurement window; measures `GET /api/events`, `GET /api/events/:id/seat-map`, `GET /api/wallet`, and `GET /api/Admin/reports/revenue` with DB reset before each run.*

| Load Level | Mean Requests | Mean Throughput (req/s) | Mean p95 (ms) | Mean Error Rate (%) | Steady-State Observation |
|---|---|---|---|---|---|
| **L1 (1 user)** | `47.0` | `3.63` | `27.7 ms` | `0.000%` | Meets all steady-state latency/error criteria |
| **L2 (10 users)** | `445.0` | `33.21` | `17.3 ms` | `0.000%` | Meets L2 criteria (`33.21 >= 20 req/s`, `17.3 <= 400 ms`) |
| **L3 (30 users)** | `1269.7` | `92.71` | `21.0 ms` | `0.000%` | Linear throughput scaling (`92.71 req/s`), `21.0 <= 800 ms` |

- **Conclusion:** Excluding the `on_start` `bcryptjs` login burst confirms the Node.js API and MySQL/MariaDB pool (`connectionLimit: 10`) scale linearly from `1` to `30` concurrent users with `p95 <= 28 ms` and `0.000%` errors.
