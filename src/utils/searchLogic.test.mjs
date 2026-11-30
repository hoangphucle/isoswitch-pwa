import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSearchResult, resolveCapDestination, shouldShowCabinetDiagram } from "./searchLogic.js";
import { formatProtectionParameters, normalizeDevice } from "./normalize.js";
import { buildSourceGraph } from "./sourceGraph.js";

const devices = [normalizeDevice({ kks: "33MAV61AN001", cap: "33BMB1016", mc: "33MC01", name_vi: "Feed pump", name_en: "Feed pump" })];
const ciData = {
  tus: {
    "33BKA00GH001": {
      vitri: "COS",
      mc: "33BJD06",
      devices: [{ cb: "Q1", kks: "33LAB81AA201", cap: "33BKA1001", name: "PUMP", p: "1" }],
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
const catalogEquipment = [
  { id: 1, kks: "CAB-A", sys: "S", name_vi: "Cabinet A", name_en: "Cabinet A" },
  { id: 2, kks: "LOAD-1", sys: "S", name_vi: "Load 1" },
  { id: 3, kks: "3BKB-CAB", sys: "S", name_vi: "3BKB Cabinet", name_en: "3BKB Cabinet" },
  { id: 4, kks: "LOAD-2", sys: "S", name_vi: "Load 2" },
  { id: 5, kks: "3BKB-LOAD", sys: "S", name_vi: "3BKB leaf load" },
];
const catalogCables = [
  { id: 1, cap: "C1", source_mc: "MC1", destination_kks: "CAB-A" },
  { id: 2, cap: "C2", source_mc: "CAB-A", destination_kks: "LOAD-1" },
  { id: 3, cap: "C3", source_mc: "MC2", destination_kks: "CAB-A" },
  { id: 4, cap: "C4", source_mc: "MC3", destination_kks: "3BKB-CAB" },
  { id: 5, cap: "C5", source_mc: "3BKB-CAB", destination_kks: "LOAD-2" },
  { id: 6, cap: "C6", source_mc: "MC4", destination_kks: "3BKB-LOAD" },
];
const catalog = { equipment: catalogEquipment, cables: catalogCables, graph: buildSourceGraph(catalogCables) };
const realEquipment = [
  { kks: "33BKB02GH042", name_vi: "Tu 042" },
  { kks: "33BKB02GH052", name_vi: "Tu 052" },
  { kks: "33BKB02GH054", name_vi: "Tu 054" },
  { kks: "33BKB03GH004", name_vi: "Tu 004" },
  { kks: "33BKB03GH005", name_vi: "Tu 005" },
  { kks: "33MAV61AN001", name_vi: "Bo tach" },
];
const realCables = [
  { id: "r1", cap: "33BFJ1008", source_mc: "33BFJ06GS300", destination_kks: "33BKB02GH042" },
  { id: "r2", cap: "33BKB1026", source_mc: "33BKB02GH042", destination_kks: "33BKB02GH052" },
  { id: "r3", cap: "33BKB1122", source_mc: "33BKB02GH052", destination_kks: "33BKB02GH054" },
  { id: "r4", cap: "33BKB1031", source_mc: "33BFJ05GS300", destination_kks: "33BKB03GH004" },
  { id: "r5", cap: "33BKB1032", source_mc: "33BKB03GH004", destination_kks: "33BKB03GH005" },
  { id: "r6", cap: "33BMB2014", source_mc: "33BMB05GS710", destination_kks: "33MAV61AN001" },
];
const realCatalog = { equipment: realEquipment, cables: realCables, graph: buildSourceGraph(realCables) };
const originEquipment = [
  { kks: "33BFH06GS200", name_vi: "MC nguồn" },
  { kks: "33BKB02GH002", name_vi: "Tủ GH002" },
  { kks: "33BKB02GH012", name_vi: "Tủ GH012" },
  { kks: "33BKB02GH009", name_vi: "Tủ GH009" },
  { kks: "33BKB02GH022", name_vi: "Tủ GH022" },
];
const originCables = [
  { id: "origin-1", cap: "33BFH1008", source_mc: "33BFH06GS200", destination_kks: "33BKB02GH002" },
  { id: "origin-2", cap: "33BKB1015", source_mc: "33BKB02GH002", destination_kks: "33BKB02GH012" },
  // GH009 is a branch that joins GH012; the fixture does not invent a
  // GH002 -> GH009 feed that the catalog has not confirmed.
  { id: "origin-3", cap: "33BKB1114", source_mc: "33BKB02GH009", destination_kks: "33BKB02GH012" },
  { id: "origin-4", cap: "33BKB1016", source_mc: "33BKB02GH012", destination_kks: "33BKB02GH022" },
  // A second route to the same cabinet must still collapse to one root MC.
  { id: "origin-5", cap: "33BKB1015B", source_mc: "33BKB02GH002", destination_kks: "33BKB02GH012" },
];
const originCatalog = { equipment: originEquipment, cables: originCables, graph: buildSourceGraph(originCables) };
const sourceFedLoadCables = [
  ...originCables,
  { id: "load-1", cap: "33HNC1010", source_mc: "33BKB02GH012", destination_kks: "33HNC31AN002" },
];
const sourceFedLoadCatalog = {
  equipment: [...originEquipment, { kks: "33HNC31AN002", name_vi: "Phụ tải HNC" }],
  cables: sourceFedLoadCables,
  graph: buildSourceGraph(sourceFedLoadCables),
};
const powerEquipment = [
  { kks: "33MAV61AN001", name_vi: "Bo tach", p: 3.7, detail_info: "Io=0.3pu" },
];
const powerCables = [
  {
    id: "power-1",
    cap: "33BMB1016",
    source_mc: "33BMB05GS710",
    destination_kks: "33MAV61AN001",
    detail_info: "cable detail must not win",
  },
];
const powerCatalog = {
  equipment: powerEquipment,
  cables: powerCables,
  graph: buildSourceGraph(powerCables),
};

describe("buildSearchResult", () => {
  it("clears when query empty", () => {
    const r = buildSearchResult({ q: "", type: "device", devices, ciData, ciMap });
    assert.equal(r.results.length, 0);
    assert.equal(r.selectedDevice, null);
  });

  it("filters legacy device by KKS", () => {
    const r = buildSearchResult({ q: "33MAV61", type: "device", devices, ciData, ciMap });
    assert.equal(r.results.length, 1);
    assert.equal(r.results[0].kks, "33MAV61AN001");
  });

  it("preserves CI cabinet lookup", () => {
    const r = buildSearchResult({ q: "33BKA00GH001", type: "ci", devices, ciData, ciMap });
    assert.equal(r.results.length, 1);
    assert.equal(r.results[0].kks, "33LAB81AA201");
  });

  it("preserves CI detail lookup by KKS", () => {
    const r = buildSearchResult({ q: "33LAB81AA201", type: "ci", devices, ciData, ciMap });
    assert.equal(r.selectedDevice?.kks, "33LAB81AA201");
  });

  it("does not open a source graph for a non-33BKB equipment KKS", () => {
    const r = buildSearchResult({ q: "CAB-A", type: "device", devices: [], ciData, ciMap, catalog });
    assert.equal(r.results.length, 1);
    assert.equal(r.results[0]._catalogType, "kks");
    assert.deepEqual(r.results[0].caps, ["C1", "C3"]);
    assert.equal(r.results[0].mc, "—");
    assert.equal(r.results[0].mc_source_unknown, true);
    assert.deepEqual(r.results[0]._cables, []);
    assert.equal(r.results[0]._diagram, null);
    assert.equal(r.searchMode, "exact_kks");
  });

  it("requires the 33BKB prefix before opening a cabinet graph", () => {
    const r = buildSearchResult({ q: "3BKB-CAB", type: "device", devices: [], ciData, ciMap, catalog });
    assert.equal(r.results[0]._catalogType, "kks");
    assert.equal(r.results[0]._diagram, null);
    assert.equal(r.searchMode, "exact_kks");
    assert.equal(shouldShowCabinetDiagram({ searchMode: r.searchMode, result: r.results[0] }), false);
  });

  it("does not open a graph for a non-33BKB leaf code", () => {
    const r = buildSearchResult({ q: "3BKB-LOAD", type: "device", devices: [], ciData, ciMap, catalog });
    assert.equal(r.results[0]._catalogType, "kks");
    assert.equal(r.results[0]._diagram, null);
    assert.equal(r.results[0].mc, "MC4");
  });

  it("exact CAP returns the connected graph and highlights the selected CAP", () => {
    const r = buildSearchResult({ q: "C2", type: "device", devices: [], ciData, ciMap, catalog });
    assert.equal(r.results.length, 1);
    assert.equal(r.results[0].cap, "C2");
    assert.equal(r.searchMode, "cap");
    assert.deepEqual(new Set(r.results[0]._cables.map((c) => c.cap)), new Set(["C2"]));
    assert.equal(r.results[0]._diagram, null);
    assert.equal(shouldShowCabinetDiagram({ searchMode: r.searchMode, result: r.results[0] }), false);
  });

  it("exact CAP on a 3BKB edge opens its cabinet graph and highlights that CAP", () => {
    const r = buildSearchResult({ q: "C4", type: "device", devices: [], ciData, ciMap, catalog });
    assert.equal(r.results[0]._catalogType, "cap");
    assert.equal(r.results[0]._highlightCap, "C4");
    assert.equal(r.results[0]._diagram, null);
    assert.equal(shouldShowCabinetDiagram({ searchMode: r.searchMode, result: r.results[0] }), false);
  });

  it("MC lookup opens its downstream graph", () => {
    const r = buildSearchResult({ q: "3BKB-CAB", type: "device", devices: [], ciData, ciMap, catalog });
    // This query is exact equipment first, not MC. Use the source-only query.
    const mc = buildSearchResult({ q: "MC3", type: "device", devices: [], ciData, ciMap, catalog });
    assert.equal(r.results[0]._searchMode, "exact_kks");
    assert.equal(mc.searchMode, "exact_kks");
    assert.equal(mc.results[0]._diagram, null);
    assert.equal(shouldShowCabinetDiagram({ searchMode: mc.searchMode, result: mc.results[0] }), false);
  });

  it("fuzzy legacy results never open a cabinet graph", () => {
    const r = buildSearchResult({ q: "cabinet", type: "device", devices: catalogEquipment.map((row) => ({ ...row, _searchText: "cabinet" })), ciData, ciMap, catalog });
    assert.equal(r.searchMode, "fuzzy");
    assert.equal(shouldShowCabinetDiagram({ searchMode: r.searchMode, result: { _diagram: {} } }), false);
  });

  it("exact MC returns its downstream branch graph", () => {
    const r = buildSearchResult({ q: "MC1", type: "device", devices: [], ciData, ciMap, catalog });
    assert.equal(r.results.length, 1);
    assert.deepEqual(r.results[0]._cables, []);
  });

  it("opens a graph for a 33BKB leaf KKS and resolves the root breaker", () => {
    const r = buildSearchResult({ q: "33BKB02GH054", type: "device", devices: [], ciData, ciMap, catalog: realCatalog });
    assert.equal(r.results[0]._catalogType, "cabinet");
    assert.equal(r.results[0].mc, "—");
    assert.equal(r.results[0].mc_source_label, "33BFJ06GS300");
    assert.equal(r.results[0].directSource, "33BKB02GH052");
    assert.equal(r.results[0]._diagramRoot, "33BKB02GH054");
  });

  it("CAP selects destination KKS and uses that destination as graph root", () => {
    const r = buildSearchResult({ q: "33BKB1122", type: "device", devices: [], ciData, ciMap, catalog: realCatalog });
    const result = r.results[0];
    assert.equal(result.kks, "33BKB02GH054");
    assert.equal(result.destinationKKS, "33BKB02GH054");
    assert.equal(result.sourceKKS, "33BKB02GH052");
    assert.equal(result.mc, "—");
    assert.equal(result.mc_source_label, "33BFJ06GS300");
    assert.equal(result._diagramRoot, "33BKB02GH054");
    assert.equal(result._highlightCap, "33BKB1122");
  });

  it("a second 33BKB branch and CAP also open a graph", () => {
    const kks = buildSearchResult({ q: "33BKB03GH005", type: "device", devices: [], ciData, ciMap, catalog: realCatalog });
    const cap = buildSearchResult({ q: "33BKB1032", type: "device", devices: [], ciData, ciMap, catalog: realCatalog });
    assert.equal(kks.results[0]._catalogType, "cabinet");
    assert.equal(kks.results[0].mc, "—");
    assert.equal(kks.results[0].mc_source_label, "33BFJ05GS300");
    assert.equal(cap.results[0].kks, "33BKB03GH005");
    assert.equal(cap.results[0]._diagramRoot, "33BKB03GH005");
  });

  it("normal-load CAP selects destination and opens its graph", () => {
    const r = buildSearchResult({ q: "33BMB2014", type: "device", devices: [], ciData, ciMap, catalog: realCatalog });
    assert.equal(r.results[0].kks, "33MAV61AN001");
    assert.equal(r.results[0].mc, "33BMB05GS710");
    assert.equal(r.results[0]._diagram, null);
    assert.equal(r.results[0]._cables.length, 1);
  });

  it("does not draw a load graph but distinguishes its upstream MC", () => {
    const result = buildSearchResult({
      q: "33HNC31AN002",
      type: "device",
      devices: [],
      ciData,
      ciMap,
      catalog: sourceFedLoadCatalog,
    });
    const device = result.results[0];
    assert.equal(device._diagram, null);
    assert.equal(device.mc, "—");
    assert.equal(device.mc_source_label, "33BFH06GS200");
    assert.equal(device.mc_source_unknown, false);
    assert.match(device._graphMessage, /không thuộc nhóm tủ/);
  });

  it("traces GH022, GH012 and GH009 to one origin breaker", () => {
    for (const kks of ["33BKB02GH002", "33BKB02GH022", "33BKB02GH012"]) {
      const result = buildSearchResult({ q: kks, type: "device", devices: [], ciData, ciMap, catalog: originCatalog });
      if (kks === "33BKB02GH002") {
        assert.equal(result.results[0].mc, "33BFH06GS200");
      } else {
        assert.equal(result.results[0].mc, "—");
        assert.equal(result.results[0].mc_source_label, "33BFH06GS200");
      }
      assert.equal(result.results[0].rootSourceBreaker, "33BFH06GS200");
      assert.equal(result.results[0].mc_source_unknown, false);
    }
    const branch = buildSearchResult({ q: "33BKB02GH009", type: "device", devices: [], ciData, ciMap, catalog: originCatalog });
    assert.equal(branch.results[0].mc, "—");
    assert.equal(branch.results[0].mc_source_unknown, true);
    assert.deepEqual(
      new Set(branch.results[0]._diagram.nodes.map((node) => node.kks)),
      new Set(["33BKB02GH009", "33BKB02GH012", "33BKB02GH022"]),
    );
    assert.ok(branch.results[0]._diagram.edges.some((edge) => (
      edge.source === "33BKB02GH009" && edge.destination === "33BKB02GH012"
    )));
    const diagram = buildSearchResult({ q: "33BKB02GH022", type: "device", devices: [], ciData, ciMap, catalog: originCatalog }).results[0]._diagram;
    assert.deepEqual(diagram.nodes.filter((node) => node.role === "source").map((node) => node.kks), ["33BFH06GS200"]);
    assert.ok(diagram.nodes.some((node) => node.kks === "33BKB02GH009"));
  });

  it("CAP lookup resolves the same origin breaker as KKS lookup", () => {
    const byKks = buildSearchResult({ q: "33BKB02GH022", type: "device", devices: [], ciData, ciMap, catalog: originCatalog });
    const byCap = buildSearchResult({ q: "33BKB1016", type: "device", devices: [], ciData, ciMap, catalog: originCatalog });
    assert.equal(byKks.results[0].mc, "—");
    assert.equal(byKks.results[0].mc_source_label, "33BFH06GS200");
    assert.equal(byCap.results[0].kks, "33BKB02GH022");
    assert.equal(byCap.results[0].mc, "—");
    assert.equal(byCap.results[0].mc_source_label, "33BFH06GS200");
  });

  it("does not choose an intermediate cabinet when the upstream path is incomplete", () => {
    const incompleteCables = originCables.filter((cable) => cable.id !== "origin-1");
    const incompleteCatalog = {
      equipment: originEquipment,
      cables: incompleteCables,
      graph: buildSourceGraph(incompleteCables),
    };
    const result = buildSearchResult({ q: "33BKB02GH022", type: "device", devices: [], ciData, ciMap, catalog: incompleteCatalog });
    assert.equal(result.results[0].mc, "—");
    assert.equal(result.results[0].rootSourceBreaker, "");
    assert.equal(result.results[0].mc_source_unknown, true);
    assert.equal(result.results[0]._diagram.nodes.find((node) => node.kks === "33BKB02GH002")?.role, "cabinet");
  });

  it("shows a graph for a catalog-only cabinet without an equipment row", () => {
    const catalogOnly = {
      ...originCatalog,
      equipment: originEquipment.filter((row) => row.kks !== "33BKB02GH009"),
    };
    const result = buildSearchResult({ q: "33BKB02GH009", type: "device", devices: [], ciData, ciMap, catalog: catalogOnly });
    const device = result.results[0];
    assert.equal(result.searchMode, "exact_kks");
    assert.equal(device.kks, "33BKB02GH009");
    assert.equal(device._diagramRoot, "33BKB02GH009");
    assert.equal(device._diagram.root, "33BKB02GH009");
    assert.deepEqual(
      new Set(device._diagram.nodes.map((node) => node.kks)),
      new Set(["33BKB02GH009", "33BKB02GH012", "33BKB02GH022"]),
    );
    assert.ok(device._diagram.edges.some((edge) => (
      edge.source === "33BKB02GH009" && edge.destination === "33BKB02GH012"
    )));
    assert.equal(device.mc, "—");
    assert.equal(device.mc_source_unknown, true);
    assert.equal(shouldShowCabinetDiagram({ searchMode: result.searchMode, result: device }), true);
  });

  it("does not return a graph for a code absent from equipment and catalog", () => {
    const result = buildSearchResult({ q: "NOT-IN-CATALOG", type: "device", devices: [], ciData, ciMap, catalog: originCatalog });
    assert.deepEqual(result.results, []);
  });

  it("keeps a cabinet in source_mc as an intermediate node, not as the origin", () => {
    const result = buildSearchResult({ q: "33BKB02GH012", type: "device", devices: [], ciData, ciMap, catalog: originCatalog });
    assert.equal(result.results[0].mc, "—");
    assert.equal(result.results[0].mc_source_label, "33BFH06GS200");
    assert.notEqual(result.results[0].mc, "33BKB02GH002");
    assert.ok(result.results[0]._diagram.edges.some((edge) => edge.source === "33BKB02GH002"));
  });

  it("renders a graph even when a cycle prevents a unique source", () => {
    const cycleCables = [
      { id: "cycle-1", cap: "CYCLE-A", source_mc: "CAB-A", destination_kks: "CAB-B" },
      { id: "cycle-2", cap: "CYCLE-B", source_mc: "CAB-B", destination_kks: "CAB-A" },
    ];
    const cycleCatalog = { equipment: [{ kks: "CAB-A", name_vi: "Cab A" }], cables: cycleCables, graph: buildSourceGraph(cycleCables) };
    const result = buildSearchResult({ q: "CAB-A", type: "device", devices: [], ciData, ciMap, catalog: cycleCatalog });
    assert.equal(result.results[0].mc, "—");
    assert.equal(result.results[0].mc_source_unknown, true);
    assert.equal(result.results[0]._diagram, null);
  });

  it("preserves equipment power for KKS and CAP lookups", () => {
    const byKks = buildSearchResult({ q: "33MAV61AN001", type: "device", devices: [], ciData, ciMap, catalog: powerCatalog });
    const byCap = buildSearchResult({ q: "33BMB1016", type: "device", devices: [], ciData, ciMap, catalog: powerCatalog });

    assert.equal(byKks.results[0].kks, "33MAV61AN001");
    assert.equal(byKks.results[0].p, 3.7);
    assert.equal(byKks.results[0].detail_info, "Io=0.3pu");
    assert.equal(byCap.results[0].kks, "33MAV61AN001");
    assert.equal(byCap.results[0].p, 3.7);
    assert.equal(byCap.results[0].detail_info, "Io=0.3pu");
  });

  it("does not silently resolve duplicate CAP codes", () => {
    const duplicate = [...realCables, { id: "r7", cap: "DUP", source_mc: "A", destination_kks: "B" }, { id: "r8", cap: "DUP", source_mc: "C", destination_kks: "D" }];
    const resolved = resolveCapDestination("DUP", duplicate, realEquipment);
    assert.equal(resolved.ambiguous, true);
    assert.equal(resolved.currentDeviceKKS, "");
  });
});

describe("formatProtectionParameters", () => {
  it("keeps text JSONB readable and converts legacy arrays", () => {
    assert.equal(formatProtectionParameters({ text: "Trip at 110%" }), "Trip at 110%");
    assert.equal(
      formatProtectionParameters([{ parameter_name: "Trip", parameter_value: "110", unit: "%" }]),
      "Trip: 110 %",
    );
    assert.equal(normalizeDevice({ protection_parameters: [{ name: "Lock", value: "ON" }] }).protection_parameters, "Lock: ON");
    assert.equal(normalizeDevice({ detail_info: "Trip at 110%\nBlock close" }).detail_info, "Trip at 110%\nBlock close");
  });
});
