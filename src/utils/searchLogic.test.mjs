import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSearchResult } from "./searchLogic.js";
import { normalizeDevice } from "./normalize.js";

const devices = [
  normalizeDevice({
    kks: "33MAV61AN001",
    cap: "33BMB1016",
    mc: "33MC01",
    name_vi: "Bơm nước",
    name_en: "Feed pump",
  }),
];

const ciData = {
  tus: {
    "33BKA00GH001": {
      vitri: "COS",
      mc: "33BJD06",
      devices: [
        {
          cb: "Q1",
          kks: "33LAB81AA201",
          cap: "33BKA1001",
          name: "PUMP",
          p: "1",
        },
      ],
    },
  },
};

const ciMap = {
  "33LAB81AA201": {
    kks: "33LAB81AA201",
    cap: "33BKA1001",
    cb: "Q1",
    name: "PUMP",
    tu: "33BKA00GH001",
  },
};

describe("buildSearchResult", () => {
  it("clears when query empty", () => {
    const r = buildSearchResult({
      q: "",
      type: "device",
      devices,
      ciData,
      ciMap,
    });
    assert.equal(r.results.length, 0);
    assert.equal(r.selectedDevice, null);
  });

  it("filters device by KKS", () => {
    const r = buildSearchResult({
      q: "33MAV61",
      type: "device",
      devices,
      ciData,
      ciMap,
    });
    assert.equal(r.results.length, 1);
    assert.equal(r.results[0].kks, "33MAV61AN001");
  });

  it("lists CI cabinet by tu code", () => {
    const r = buildSearchResult({
      q: "33BKA00GH001",
      type: "ci",
      devices,
      ciData,
      ciMap,
    });
    assert.equal(r.results.length, 1);
    assert.equal(r.selectedDevice, null);
  });

  it("opens CI detail by KKS in map", () => {
    const r = buildSearchResult({
      q: "33LAB81AA201",
      type: "ci",
      devices,
      ciData,
      ciMap,
    });
    assert.equal(r.selectedDevice?.kks, "33LAB81AA201");
  });
});
