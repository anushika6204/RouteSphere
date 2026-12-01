# RouteSphere

RouteSphere is a synthetic logistics platform with a Next.js dispatcher UI, an Express shipment API, a FastAPI GPS tracking service, PostgreSQL, and Redis.

## Architecture

- `apps/web`: Next.js App Router interface for dispatch, shipments, and fleet views.
- `apps/api`: Express business API owning shipment lifecycle and GPS ingestion endpoints.
- `apps/tracking`: FastAPI bounded tracking service for GPS projection, ETA/position, and fleet reporting.
- `database/init.sql`: PostgreSQL schema and indexes.
- `docker-compose.yml`: local production-like stack.

## Run locally

1. Copy environment values:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Start the stack:
   ```powershell
   docker compose up --build
   ```
3. Open:
   - UI: http://localhost:3000
   - API: http://localhost:4000/health
   - Tracking OpenAPI: http://localhost:8000/docs

## Run without Docker

```powershell
cd apps/api
npm install
npm start

cd ../tracking
python -m venv .venv
. .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

cd ../web
npm install
npm run dev
```

## Tests

```powershell
cd apps/api
npm install
npm test

cd ../tracking
python -m pytest

cd ../web
npm run build
```

## API behavior

- Shipment status transitions are: `PENDING -> ASSIGNED -> IN_TRANSIT -> DELIVERED`, with cancellation allowed before delivery.
- GPS event `event_id` values are idempotency keys.
- The latest projection uses the greatest `recorded_at`; late events preserve history and do not replace it.
- Coordinates outside WGS84 bounds are rejected.

## Security and operations

Do not commit real secrets. Use HTTPS in deployment, protect map keys, keep PostgreSQL private, and restrict CORS/network access. Health endpoints support liveness checks; container health checks and persistent volumes are included. Database backup and restore commands must be documented during deployment.
