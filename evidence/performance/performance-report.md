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

## 3. Root Cause Interpretation
1. **Zero HTTP/DB Errors (`0.000%`):** Even at 30 concurrent users, the server did not drop or fail requests.
2. **Throughput Collapse at 30 Users (`20.32 -> 4.67 req/s`) & High p95 (`9433 ms`):**
   - `POST /api/auth/login` and `/api/Admin/auth/login` run `bcrypt` hashing on Node.js's 4-thread `libuv` pool; 30 simultaneous `on_start` logins saturate CPU/libuv threads.
   - `backend/config/database.js` uses `connectionLimit: 10`, causing connection queueing when 30 users hit DB-backed endpoints concurrently.
   - Per integrity rules, pre-defined acceptance criteria were **not** weakened after observing these misses; this bottleneck is logged as an open performance risk/limitation in Batch 4.
