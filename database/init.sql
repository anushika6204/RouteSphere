CREATE TABLE IF NOT EXISTS shipments (
  id UUID PRIMARY KEY,
  tracking_number VARCHAR(32) UNIQUE NOT NULL,
  status VARCHAR(32) NOT NULL,
  origin JSONB NOT NULL,
  destination JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gps_events (
  event_id VARCHAR(100) PRIMARY KEY,
  shipment_id UUID NOT NULL REFERENCES shipments(id),
  latitude NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  recorded_at TIMESTAMPTZ NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gps_shipment_recorded ON gps_events(shipment_id, recorded_at DESC);
