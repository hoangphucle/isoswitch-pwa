import test from "node:test";
import assert from "node:assert/strict";
import { selectCatalogSnapshot } from "./catalogCache.js";

test("offline catalog fallback selects the cached dataset", () => {
  const cached = { equipment: [{ kks: "E1" }], cables: [{ cap: "C1" }], syncedAt: 123 };
  const result = selectCatalogSnapshot(null, cached);
  assert.equal(result.fromCache, true);
  assert.equal(result.snapshot, cached);
});

test("a remote catalog replaces cached data", () => {
  const remote = { equipment: [{ kks: "E2" }], cables: [], syncedAt: 456 };
  const cached = { equipment: [{ kks: "E1" }], cables: [], syncedAt: 123 };
  const result = selectCatalogSnapshot(remote, cached);
  assert.equal(result.fromCache, false);
  assert.equal(result.snapshot, remote);
});
