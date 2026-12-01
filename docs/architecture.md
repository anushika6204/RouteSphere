# RouteSphere Architecture

## Service ownership

| Service | Owns |
|---|---|
| Next.js web | UI state and presentation |
| Express API | Shipment lifecycle, dispatch state, and business authorization |
| FastAPI tracking | GPS validation/projection, route optimization, ETA/reporting |
| PostgreSQL | Durable shipments and immutable GPS history |
| Redis | Future caching and asynchronous job transport |

## Request flow

Browser -> Next.js -> Express/FastAPI -> PostgreSQL

The Express API and FastAPI service are separate deployments. Express owns authoritative shipment records. FastAPI owns derived tracking projections and route calculations; it does not duplicate authoritative shipment data.

## GPS ordering and idempotency

Every GPS event has an `event_id` primary key. Duplicate event IDs are ignored as already received. `recorded_at` determines which event becomes the latest projection, so late and out-of-order events remain in history without replacing a newer position.

## Concurrency

Shipment state transitions should be performed inside a PostgreSQL transaction with a compare-and-set-style status predicate. GPS event inserts use the event ID primary key to prevent duplicates. The current in-memory demonstrations are suitable for local assessment only and must be replaced by PostgreSQL/Redis-backed persistence before production.
