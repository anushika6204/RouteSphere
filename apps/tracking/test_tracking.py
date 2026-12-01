from fastapi.testclient import TestClient
from main import app, events, projections

client = TestClient(app)


def setup_function():
    events.clear()
    projections.clear()


def test_duplicate_event_is_idempotent():
    payload = {
        "event_id": "gps-1",
        "shipment_id": "RS-2048",
        "latitude": 30.2672,
        "longitude": -97.7431,
        "recorded_at": "2026-12-01T10:00:00Z",
    }
    first = client.post("/api/v1/gps-events", json=payload)
    second = client.post("/api/v1/gps-events", json=payload)
    assert first.status_code == 202
    assert second.json()["duplicate"] is True
    assert len(events) == 1


def test_out_of_order_event_does_not_replace_latest():
    client.post("/api/v1/gps-events", json={
        "event_id":"gps-late","shipment_id":"RS-2048","latitude":31.0,"longitude":-97.0,
        "recorded_at":"2026-12-01T12:00:00Z"})
    client.post("/api/v1/gps-events", json={
        "event_id":"gps-old","shipment_id":"RS-2048","latitude":30.0,"longitude":-96.0,
        "recorded_at":"2026-12-01T11:00:00Z"})
    location = client.get("/api/v1/shipments/RS-2048/location").json()
    assert location["latitude"] == 31.0


def test_route_validation_rejects_more_than_capacity():
    response = client.post("/api/v1/routes/optimize", json={
        "depot":[30.2672,-97.7431],
        "capacity":5,
        "stops":[
            {"stop_id":"A","latitude":30.27,"longitude":-97.74,"demand":3,"window_start":480,"window_end":600},
            {"stop_id":"B","latitude":30.28,"longitude":-97.72,"demand":3,"window_start":480,"window_end":600},
        ]
    })
    assert response.status_code == 200
    assert response.json()["route"] == ["A"]
