from locust import HttpUser, task, between

SEEDED_EVENT_ID = "33333333-3333-4333-8333-333333333333"


class CatalogOnlyUser(HttpUser):
    wait_time = between(0.2, 0.5)

    @task(4)
    def browse_catalog(self):
        self.client.get("/api/events", name="GET /api/events")

    @task(3)
    def view_seat_map(self):
        self.client.get(
            f"/api/events/{SEEDED_EVENT_ID}/seat-map",
            name="GET /api/events/:id/seat-map",
        )
