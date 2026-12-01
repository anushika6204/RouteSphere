import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { app } from "../src/server.js";

async function withServer(run) {
  const server = app.listen(0);
  await once(server, "listening");
  try { await run(`http://127.0.0.1:${server.address().port}`); } finally { server.close(); }
}

test("health endpoint", async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/health`);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, "ok");
  });
});

test("rejects impossible GPS coordinates", async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/v1/gps-events`, {
      method:"POST", headers:{ "content-type":"application/json" },
      body:JSON.stringify({ shipmentId:"RS-2048", eventId:"evt-invalid", latitude:91, longitude:20, recordedAt:"2026-12-01T10:00:00Z" })
    });
    assert.equal(response.status, 400);
  });
});
