from locust import HttpUser, task, between
import os

SEEDED_EVENT_ID = "33333333-3333-4333-8333-333333333333"
ADMIN_ID = os.getenv("DEFAULT_ADMIN_ID", "30509251603574")
ADMIN_PASSWORD = os.getenv("DEFAULT_ADMIN_PASSWORD", "123456")


class ElshabouryUser(HttpUser):
    wait_time = between(0.2, 0.5)
    token = None
    admin_token = None

    def on_start(self):
        res = self.client.post(
            "/api/auth/login",
            json={"username": "attendee@test.local", "password": "Test@1234"},
            name="/api/auth/login [init]",
        )
        if res.status_code == 200:
            self.token = res.json().get("token")

        adm = self.client.post(
            "/api/Admin/auth/login",
            json={"adminId": ADMIN_ID, "password": ADMIN_PASSWORD},
            name="/api/Admin/auth/login [init]",
        )
        if adm.status_code == 200:
            self.admin_token = adm.json().get("token")

    @task(4)
    def browse_catalog(self):
        self.client.get("/api/events", name="GET /api/events")

    @task(3)
    def view_seat_map(self):
        self.client.get(
            f"/api/events/{SEEDED_EVENT_ID}/seat-map",
            name="GET /api/events/:id/seat-map",
        )

    @task(2)
    def login_user(self):
        self.client.post(
            "/api/auth/login",
            json={"username": "attendee@test.local", "password": "Test@1234"},
            name="POST /api/auth/login",
        )

    @task(2)
    def check_wallet_and_admin_report(self):
        if self.token:
            self.client.get(
                "/api/wallet",
                headers={"Authorization": f"Bearer {self.token}"},
                name="GET /api/wallet",
            )
        if self.admin_token:
            self.client.get(
                "/api/Admin/reports/revenue",
                headers={"Authorization": f"Bearer {self.admin_token}"},
                name="GET /api/Admin/reports/revenue",
            )
