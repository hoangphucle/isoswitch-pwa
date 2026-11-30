import test from "node:test";
import assert from "node:assert/strict";
import { loadAllPages } from "./pagination.js";

test("pagination loads all 2251 equipment rows", async () => {
  const rows = Array.from({ length: 2251 }, (_, id) => ({ id }));
  const calls = [];
  const result = await loadAllPages(async (start, end) => {
    calls.push([start, end]);
    return rows.slice(start, end + 1);
  }, 500);
  assert.equal(result.length, 2251);
  assert.equal(calls.length, 5);
});

test("pagination loads all 6328 cable rows", async () => {
  const rows = Array.from({ length: 6328 }, (_, id) => ({ id }));
  const result = await loadAllPages(async (start, end) => rows.slice(start, end + 1), 500);
  assert.equal(result.length, 6328);
});

test("pagination does not stop at the old 5001-device boundary", async () => {
  const rows = Array.from({ length: 5002 }, (_, id) => ({ id }));
  const result = await loadAllPages(async (start, end) => rows.slice(start, end + 1), 500);
  assert.equal(result.length, 5002);
  assert.equal(result.at(-1).id, 5001);
});
