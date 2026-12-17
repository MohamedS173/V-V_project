from locust import HttpUser, task, between
import os

SEEDED_EVENT_ID = "33333333-3333-4333-8333-333333333333"


class SteadyStateUserV3(HttpUser):
    wait_time = between(0.2, 0.5)

    def on_start(self):
        self.token = os.getenv("LOCUST_USER_TOKEN", "")
        self.admin_token = os.getenv("LOCUST_ADMIN_TOKEN", "")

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
