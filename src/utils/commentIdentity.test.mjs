import test from "node:test";
import assert from "node:assert/strict";
import { matchesDeviceComment } from "./commentIdentity.js";

test("KKS-scoped comments only match the same device", () => {
  assert.equal(matchesDeviceComment({ device_mc: "MC1", device_kks: "KKS-1" }, { mc: "MC1", kks: "KKS-1" }), true);
  assert.equal(matchesDeviceComment({ device_mc: "MC1", device_kks: "KKS-2" }, { mc: "MC1", kks: "KKS-1" }), false);
});

test("legacy MC-only comments remain visible for the matching MC", () => {
  assert.equal(matchesDeviceComment({ device_mc: "MC1" }, { mc: "MC1", kks: "KKS-1" }), true);
  assert.equal(matchesDeviceComment({ device_mc: "MC2" }, { mc: "MC1", kks: "KKS-1" }), false);
});
