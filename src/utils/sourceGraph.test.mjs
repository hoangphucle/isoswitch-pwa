import test from "node:test";
import assert from "node:assert/strict";
import { buildCabinetDiagram, buildSourceGraph, findUpstreamSources, searchByCAP, searchByKKS, searchByMC, searchCabinet } from "./sourceGraph.js";

const rows = [
  { id: 1, cap: "C1", source_mc: "CB1", destination_kks: "CAB-A" },
  { id: 2, cap: "C2", source_mc: "CAB-A", destination_kks: "CAB-B" },
  { id: 3, cap: "C3", source_mc: "CAB-A", destination_kks: "LOAD-1" },
  { id: 4, cap: "C4", source_mc: "CAB-B", destination_kks: "LOAD-2" },
  { id: 5, cap: "C5", source_mc: "CB2", destination_kks: "CAB-A" },
];
const graph = buildSourceGraph(rows);

test("KKS returns one equipment and every cable terminating at it", () => {
  const result = searchByKKS("cab-a", [{ kks: "CAB-A", name_vi: "Tủ A" }], rows);
  assert.equal(result.equipment.kks, "CAB-A");
  assert.deepEqual(result.cables.map((c) => c.CAP ?? c.cap), ["C1", "C5"]);
});

test("CAP includes selected cable and connected upstream/downstream branches", () => {
  const result = searchByCAP("C2", graph);
  assert.deepEqual(new Set(result.cables.map((c) => c.cap)), new Set(["C1", "C2", "C3", "C4", "C5"]));
});

test("MC returns direct source cables without unrelated branches", () => {
  assert.deepEqual(new Set(searchByMC("CB1", graph).map((c) => c.cap)), new Set(["C1"]));
});

test("cabinet MC can explicitly traverse downstream branches", () => {
  assert.deepEqual(new Set(searchByMC("CB1", graph, { traverse: true }).map((c) => c.cap)), new Set(["C1", "C2", "C3", "C4"]));
});

test("cabinet lookup traces incoming sources and outgoing branches", () => {
  assert.deepEqual(new Set(searchCabinet("CAB-B", graph).map((c) => c.cap)), new Set(["C1", "C2", "C3", "C4", "C5"]));
});

test("cabinet diagram fans out from every upstream spine node", () => {
  const diagram = buildCabinetDiagram("CAB-B", graph, [
    { kks: "CAB-A", name_vi: "Cabinet A" },
    { kks: "CAB-B", name_vi: "Cabinet B" },
    { kks: "LOAD-1", name_vi: "Load 1" },
  ]);
  assert.ok(diagram.nodes.some((node) => node.kks === "LOAD-1"));
  assert.ok(diagram.edges.some((edge) => edge.source === "CAB-A" && edge.destination === "LOAD-1"));
  assert.equal(diagram.nodes.find((node) => node.kks === "CAB-B")?.role, "cabinet");
});

test("cabinet diagram preserves branching nodes and cable edges", () => {
  const diagram = buildCabinetDiagram("CAB-A", graph, [
    { kks: "CAB-A", name_vi: "Cabinet A" },
    { kks: "CAB-B", name_vi: "Cabinet B" },
    { kks: "LOAD-1", name_vi: "Load 1" },
  ]);
  assert.deepEqual(new Set(diagram.nodes.map((node) => node.kks)), new Set(["CB1", "CB2", "CAB-A", "CAB-B", "LOAD-1", "LOAD-2"]));
  assert.deepEqual(new Set(diagram.edges.map((edge) => edge.cap)), new Set(["C1", "C2", "C3", "C4", "C5"]));
  assert.equal(diagram.nodes.find((node) => node.kks === "CAB-A")?.level, 0);
});

test("duplicate source/destination rows remain separate cables", () => {
  const duplicateGraph = buildSourceGraph([
    { id: 10, cap: "D1", source_mc: "MC", destination_kks: "CAB" },
    { id: 11, cap: "D2", source_mc: "MC", destination_kks: "CAB" },
  ]);
  assert.equal(searchByMC("MC", duplicateGraph).length, 2);
});

test("cycle protection terminates and keeps reachable rows", () => {
  const cyclic = buildSourceGraph([
    { id: 1, cap: "A", source_mc: "N1", destination_kks: "N2" },
    { id: 2, cap: "B", source_mc: "N2", destination_kks: "N1" },
    { id: 3, cap: "C", source_mc: "N2", destination_kks: "LOAD" },
  ]);
  assert.deepEqual(new Set(searchByMC("N1", cyclic, { traverse: true }).map((c) => c.cap)), new Set(["A", "B", "C"]));
});

test("cycle-only upstream data has no fabricated source root", () => {
  const cyclic = buildSourceGraph([
    { id: 1, cap: "A", source_mc: "N1", destination_kks: "N2" },
    { id: 2, cap: "B", source_mc: "N2", destination_kks: "N1" },
  ]);
  const result = findUpstreamSources("N2", cyclic);
  assert.deepEqual(result.roots, []);
});
