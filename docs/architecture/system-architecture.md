# System Architecture — Elshaboury Events

Elshaboury Events is a full-stack MVC web application with a Node.js/Express REST & Socket.IO backend, static HTML/CSS/JS frontend, MySQL-compatible relational database, and optional external AI integrations (Python Flask ML service and OpenAI).

```mermaid
flowchart TD
    U["Guest / Attendee / Organizer"] --> FE["Frontend (HTML / CSS / JS)"]
    A["Platform Administrator"] --> AFE["Admin Console (HTML / CSS / JS)"]
    FE --> API["Node.js / Express REST API + Socket.IO + Auth & Lockdown Middleware"]
    AFE --> API
    API --> M1["Account & Profile"]
    API --> M2["Events & Organizer"]
    API --> M3["Booking & Check-In"]
    API --> M4["Wallet, Payments & Vault"]
    API --> M5["Communication & Support"]
    API --> M6["Admin Console & Audit"]
    API --> M7["AI & Marketing"]
    M1 & M2 & M3 & M4 & M5 & M6 & M7 --> DB[("MySQL / MariaDB<br/>Isolated Test Schema: event_registration_test_db")]
    M7 -. "Mocked in Tests" .-> FLASK["Flask ML Service"]
    M7 -. "Mocked in Tests" .-> OAI["OpenAI API"]
```

## Interacting Modules (Data Exchange)
1. **Events & Organizer → Booking & Check-In:** Approved event status, registration deadline, seat tier capacities (`standard_seats`, `special_seats`, `vip_seats`), and pricing feed seat map and checkout validation.
2. **Booking & Check-In ↔ Wallet, Payments & Vault:** Checkout atomically records bookings/payments, debits user wallet (for wallet/split modes), credits the event vault, and updates seat availability; cancellations restore seats, transfer refunds from vault to user wallet, and notify the waitlist.
3. **Admin Console & Audit ↔ All Modules:** Admin approvals transition events (`pending` → `approved`/`rejected`), withdrawal reviews transition withdrawal state (`pending` → `processing`/`completed`/`failed`), and platform lockdown (`platformAccessMiddleware`) gates non-admin web/API traffic.
