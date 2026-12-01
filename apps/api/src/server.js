import express from "express";
import crypto from "node:crypto";

const app = express();
app.use(express.json({ limit: "1mb" }));

const transitions = { PENDING:["ASSIGNED","CANCELLED"], ASSIGNED:["IN_TRANSIT","CANCELLED"], IN_TRANSIT:["DELIVERED","CANCELLED"], DELIVERED:[], CANCELLED:[] };
const shipments = new Map([["RS-2048", { id:"RS-2048", status:"IN_TRANSIT", origin:"Austin", destination:"Dallas" }]]);
const gpsEvents = new Map();

app.use((req, res, next) => {
  const requestId = req.header("x-request-id") || crypto.randomUUID();
  res.setHeader("x-request-id", requestId);
  next();
});
app.get("/health", (_req, res) => res.json({ status:"ok", service:"routesphere-api" }));
app.get("/api/v1/shipments", (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 20)));
  const all = [...shipments.values()];
  res.json({ data:all.slice((page-1)*limit, page*limit), meta:{ page, limit, total:all.length } });
});
app.post("/api/v1/shipments", (req, res) => {
  const { origin, destination } = req.body || {};
  if (!origin || !destination || origin.length > 120 || destination.length > 120) {
    return res.status(400).json({ error:{ code:"VALIDATION_ERROR", message:"origin and destination are required" } });
  }
  const id = `RS-${Date.now().toString().slice(-6)}`;
  const shipment = { id, status:"PENDING", origin, destination };
  shipments.set(id, shipment);
  res.status(201).json({ data:shipment });
});
app.patch("/api/v1/shipments/:id/status", (req, res) => {
  const shipment = shipments.get(req.params.id);
  const status = req.body?.status;
  if (!shipment) return res.status(404).json({ error:{ code:"NOT_FOUND", message:"Shipment not found" } });
  if (!Object.hasOwn(transitions, status)) return res.status(400).json({ error:{ code:"VALIDATION_ERROR", message:"Invalid shipment status" } });
  if (!transitions[shipment.status].includes(status)) return res.status(409).json({ error:{ code:"INVALID_TRANSITION", message:`${shipment.status} cannot transition to ${status}` } });
  shipment.status = status;
  res.json({ data:shipment });
});
app.post("/api/v1/gps-events", (req, res) => {
  const { shipmentId, latitude, longitude, recordedAt, eventId } = req.body || {};
  if (!shipmentId || !shipments.has(shipmentId)) return res.status(404).json({ error:{ code:"NOT_FOUND", message:"Shipment not found" } });
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) return res.status(400).json({ error:{ code:"VALIDATION_ERROR", message:"Invalid coordinates" } });
  if (!recordedAt || Number.isNaN(Date.parse(recordedAt))) return res.status(400).json({ error:{ code:"VALIDATION_ERROR", message:"recordedAt must be ISO-8601" } });
  if (!eventId) return res.status(400).json({ error:{ code:"VALIDATION_ERROR", message:"eventId is required" } });
  if (gpsEvents.has(eventId)) return res.status(200).json({ data:gpsEvents.get(eventId), duplicate:true });
  const event = { eventId, shipmentId, latitude, longitude, recordedAt };
  gpsEvents.set(eventId, event);
  res.status(202).json({ data:event });
});

export { app };
if (process.argv[1]?.endsWith("server.js")) app.listen(process.env.PORT || 4000, () => console.log("RouteSphere API listening"));
