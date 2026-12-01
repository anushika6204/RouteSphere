from datetime import datetime, timezone
from math import hypot
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, ConfigDict

app = FastAPI(title="RouteSphere Tracking", version="1.0.0")


class GPSEvent(BaseModel):
    model_config = ConfigDict(extra="forbid")
    event_id: str = Field(min_length=1, max_length=100)
    shipment_id: str = Field(min_length=1, max_length=100)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    recorded_at: datetime


events: dict[str, GPSEvent] = {}
projections: dict[str, GPSEvent] = {}


@app.get("/health")
def health():
    return {"status": "ok", "service": "routesphere-tracking"}


@app.post("/api/v1/gps-events", status_code=202)
def ingest(event: GPSEvent):
    if event.event_id in events:
        return {"data": event.model_dump(mode="json"), "duplicate": True}
    events[event.event_id] = event
    current = projections.get(event.shipment_id)
    if current is None or event.recorded_at >= current.recorded_at:
        projections[event.shipment_id] = event
    return {"data": event.model_dump(mode="json"), "duplicate": False}


@app.get("/api/v1/shipments/{shipment_id}/location")
def latest_location(shipment_id: str):
    event = projections.get(shipment_id)
    if event is None:
        raise HTTPException(status_code=404, detail="No location available")
    return event.model_dump(mode="json")


@app.get("/api/v1/fleet/report")
def fleet_report():
    return {"vehicles_reporting": len(projections), "event_count": len(events)}


class RouteStop(BaseModel):
    model_config = ConfigDict(extra="forbid")
    stop_id: str = Field(min_length=1, max_length=100)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    demand: float = Field(ge=0)
    window_start: int = Field(ge=0)
    window_end: int = Field(gt=0)


class RouteRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    depot: tuple[float, float]
    capacity: float = Field(gt=0)
    stops: list[RouteStop]


@app.post("/api/v1/routes/optimize")
def optimize_route(request: RouteRequest):
    if len(request.stops) > 100:
        raise HTTPException(status_code=400, detail="Maximum 100 stops")
    remaining = list(request.stops)
    route: list[str] = []
    capacity_left = request.capacity
    current = request.depot
    elapsed = 480
    distance = 0.0

    while remaining:
        feasible = [
            stop for stop in remaining
            if stop.demand <= capacity_left
            and elapsed >= stop.window_start
            and elapsed <= stop.window_end
        ]
        if not feasible:
            break
        next_stop = min(feasible, key=lambda stop: hypot(stop.latitude-current[0], stop.longitude-current[1]))
        segment = hypot(next_stop.latitude-current[0], next_stop.longitude-current[1])
        distance += segment
        elapsed += max(15, round(segment * 60))
        capacity_left -= next_stop.demand
        route.append(next_stop.stop_id)
        remaining.remove(next_stop)
        current = (next_stop.latitude, next_stop.longitude)

    return {"route": route, "estimated_distance_units": round(distance, 3), "unassigned": [stop.stop_id for stop in remaining], "algorithm": "Greedy nearest feasible stop"}
