# Performance Acceptance Criteria & Experiment Design

**Tool:** Locust `2.47.0` (headless, local-only against `http://127.0.0.1:5056`, isolated `event_registration_test_db`).  
**Date Defined:** Pre-execution (Batch 3). *These criteria are locked before running any load test and will not be altered post-hoc.*

---

## 1. Justified Load Levels
| Load Level | Concurrent Users | Spawn Rate | Duration per Run | Repetitions | Rationale |
|---|---|---|---|---|---|
| **Baseline (L1)** | `1` user | `1/s` | `15s` | `3` runs | Measures single-user latency floor without contention. |
| **Normal Load (L2)** | `10` users | `5/s` | `15s` | `3` runs | Represents typical concurrent browsing, login, and wallet/admin queries. |
| **Peak Stress (L3)** | `30` users | `10/s` | `15s` | `3` runs | Stress-tests single-process Node.js + MySQL/MariaDB pool (`connectionLimit: 10`) under 3× pool concurrency. |

---

## 2. Measurable Acceptance Criteria (Per Endpoint Group)

| Endpoint Group | Endpoints | Max p95 Response Time | Max Error Rate | Min Throughput (at L2: 10 users) | Justification |
|---|---|---|---|---|---|
| **Catalog & Seat Map** | `GET /api/events`, `GET /api/events/:id/seat-map` | `<= 250 ms` (L1/L2), `<= 500 ms` (L3) | `< 1.0%` | `>= 10 req/s` | Read-heavy public endpoints; sub-250ms p95 keeps browsing responsive. |
| **Authentication** | `POST /api/auth/login` | `<= 500 ms` (L1/L2), `<= 1000 ms` (L3) | `< 1.0%` | `>= 3 req/s` | Includes `bcrypt` verification (CPU-bound), so higher p95 budget than pure SQL reads. |
| **Wallet / Admin Report** | `GET /api/wallet`, `GET /api/Admin/reports/revenue` | `<= 350 ms` (L1/L2), `<= 750 ms` (L3) | `< 1.0%` | `>= 4 req/s` | Authenticated aggregation queries against MySQL/MariaDB. |
| **Overall Aggregate** | All weighted requests | `<= 400 ms` (L2), `<= 800 ms` (L3) | `< 1.0%` | `>= 20 req/s` (L2) | Ensures healthy overall user experience without pool exhaustion. |

---

## 3. Repeatability Protocol
1. Before **each** run, reset and seed `event_registration_test_db` via `npm run db:reset`.
2. Run Locust headless with fixed `15s` duration (`--run-time 15s --headless --only-summary`).
3. Save raw Locust CSVs (`_stats.csv`, `_stats_history.csv`, `_failures.csv`) for every run in `evidence/performance/`.
