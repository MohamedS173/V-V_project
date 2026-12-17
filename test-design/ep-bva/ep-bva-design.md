# Equivalence Partitioning (EP) & Boundary Value Analysis (BVA)

Derived strictly from [revised-requirements.md](../../docs/requirements/revised-requirements.md) and [functional-requirements.md](../../docs/requirements/functional-requirements.md) **before inspecting implementation code**.

---

## 1. Equivalence Partitioning (EP)

### 1.1 Wallet Top-Up Amount (`FR-17`: `50–10,000 EGP` inclusive)
| Partition ID | Condition | Representative Input | Expected Result |
|---|---|---|---|
| `EP-TOPUP-01` | Valid (`50 <= amount <= 10000`) | `500` | Accepted (`200`), wallet credited by `500` |
| `EP-TOPUP-02` | Invalid Below Minimum (`amount < 50`, positive) | `25` | Rejected (`400`) |
| `EP-TOPUP-03` | Invalid Zero / Negative (`amount <= 0`) | `-10` | Rejected (`400`) |
| `EP-TOPUP-04` | Invalid Above Maximum (`amount > 10000`) | `15000` | Rejected (`400`) |
| `EP-TOPUP-05` | Invalid Non-Numeric (`NaN` / string) | `"abc"` | Rejected (`400`) |

### 1.2 Event Review Rating (`FR-24`: integer `1–5`)
| Partition ID | Condition | Representative Input | Expected Result |
|---|---|---|---|
| `EP-RATE-01` | Valid (`1 <= rating <= 5`, integer) | `4` | Accepted (`200/201`) |
| `EP-RATE-02` | Invalid Below Minimum (`rating < 1`) | `0` | Rejected (`400`) |
| `EP-RATE-03` | Invalid Above Maximum (`rating > 5`) | `7` | Rejected (`400`) |
| `EP-RATE-04` | Invalid Non-Integer / Non-Numeric | `3.5` / `"five"` | Rejected (`400`) |

### 1.3 Support Ticket Subject & Message (`FR-27`: subject `1–255`, message `1–500`)
| Partition ID | Condition | Representative Input | Expected Result |
|---|---|---|---|
| `EP-SUP-01` | Valid Subject (`1..255`) & Message (`1..500`) | Subject `"Help"`, Message `"Need refund info"` | Accepted (`201`) |
| `EP-SUP-02` | Invalid Empty Subject (`""` / whitespace) | Subject `""`, Message `"Valid"` | Rejected (`400`) |
| `EP-SUP-03` | Invalid Oversized Subject (`> 255` chars) | Subject `'a'.repeat(260)`, Message `"Valid"` | Rejected (`400`) |
| `EP-SUP-04` | Invalid Empty Message (`""` / whitespace) | Subject `"Valid"`, Message `""` | Rejected (`400`) |
| `EP-SUP-05` | Invalid Oversized Message (`> 500` chars) | Subject `"Valid"`, Message `'b'.repeat(510)` | Rejected (`400`) |

---

## 2. Boundary Value Analysis (BVA)

| Case ID | Req ID | Input Field & Bounds | Boundary Point | Input Value | Expected Result | Justification |
|---|---|---|---|---|---|---|
| `BVA-TOP-01` | `FR-17` | Top-up (`50..10000`) | `min - 1` | `49.99` | Rejected (`400`) | Just below minimum allowed top-up |
| `BVA-TOP-02` | `FR-17` | Top-up (`50..10000`) | `min` | `50` | Accepted (`200`) | Exact lower boundary |
| `BVA-TOP-03` | `FR-17` | Top-up (`50..10000`) | `max` | `10000` | Accepted (`200`) | Exact upper boundary |
| `BVA-TOP-04` | `FR-17` | Top-up (`50..10000`) | `max + 1` | `10000.01` | Rejected (`400`) | Just above maximum allowed top-up |
| `BVA-CARD-01` | `FR-18` | Card digits (`12..19`) | `min - 1` (11 digits) | `"41111111111"` | Rejected (`400`) | Below minimum card length |
| `BVA-CARD-02` | `FR-18` | Card digits (`12..19`) | `min` (12 digits) | `"411111111111"` | Accepted (`200/201`) | Minimum valid card length |
| `BVA-CARD-03` | `FR-18` | Card digits (`12..19`) | `max` (19 digits) | `"4111111111111111111"` | Accepted (`200/201`) | Maximum valid card length |
| `BVA-CARD-04` | `FR-18` | Card digits (`12..19`) | `max + 1` (20 digits) | `"41111111111111111111"` | Rejected (`400`) | Above maximum card length |
| `BVA-RATE-01` | `FR-24` | Rating (`1..5`) | `min - 1` | `0` | Rejected (`400`) | Below minimum rating |
| `BVA-RATE-02` | `FR-24` | Rating (`1..5`) | `min` | `1` | Accepted (`200/201`) | Minimum valid rating |
| `BVA-RATE-03` | `FR-24` | Rating (`1..5`) | `max` | `5` | Accepted (`200/201`) | Maximum valid rating |
| `BVA-RATE-04` | `FR-24` | Rating (`1..5`) | `max + 1` | `6` | Rejected (`400`) | Above maximum rating |
| `BVA-SUP-01` | `FR-27` | Subject (`1..255`) | `min - 1` (0 chars) | `""` | Rejected (`400`) | Empty subject |
| `BVA-SUP-02` | `FR-27` | Subject (`1..255`) | `min` (1 char) | `"A"` | Accepted (`201`) | Shortest valid subject |
| `BVA-SUP-03` | `FR-27` | Subject (`1..255`) | `max` (255 chars) | `'S'.repeat(255)` | Accepted (`201`) | Longest valid subject |
| `BVA-SUP-04` | `FR-27` | Subject (`1..255`) | `max + 1` (256 chars) | `'S'.repeat(256)` | Rejected (`400`) | Exceeds subject limit |
| `BVA-SUP-05` | `FR-27` | Message (`1..500`) | `min` (1 char) | `"M"` | Accepted (`201`) | Shortest valid message |
| `BVA-SUP-06` | `FR-27` | Message (`1..500`) | `max` (500 chars) | `'M'.repeat(500)` | Accepted (`201`) | Longest valid message |
| `BVA-SUP-07` | `FR-27` | Message (`1..500`) | `max + 1` (501 chars) | `'M'.repeat(501)` | Rejected (`400`) | Exceeds message limit |
| `BVA-SEAT-01` | `FR-09` | Seat number (`1..tier_cap`) | `min - 1` | `0` | Rejected (`400`) | Out-of-tier seat below 1 |
| `BVA-SEAT-02` | `FR-09` | Seat number (`1..tier_cap`) | `min` | `1` | Accepted (`200/201`) | First seat in tier |
| `BVA-SEAT-03` | `FR-09` | Seat number (`1..tier_cap`) | `max` | `tier_capacity` | Accepted (`200/201`) | Last seat in tier |
| `BVA-SEAT-04` | `FR-09` | Seat number (`1..tier_cap`) | `max + 1` | `tier_capacity + 1` | Rejected (`400`) | Out-of-tier seat above capacity |
