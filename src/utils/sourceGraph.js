import { normalizeText } from "./normalize.js";

const code = (value) => normalizeText(String(value ?? ""));

/**
 * Builds a directed source graph from normalized cable rows.
 * Each cable represents SOURCE_MC -> DESTINATION_KKS.
 * Input rows may use either normalized or legacy column names.
 */
export function buildSourceGraph(cableRows = []) {
  const cables = cableRows
    .map((row, index) => {
      const cap = code(row.cap ?? row.CAP);
      const source = code(row.source_mc ?? row.SOURCE_MC ?? row.mc ?? row.MC);
      const destination = code(
        row.destination_kks ?? row.DESTINATION_KKS ?? row.kks ?? row.KKS,
      );
      if (!cap || !source || !destination) return null;
      return {
        ...row,
        id: row.id ?? row.ID ?? index,
        cap,
        source_mc: source,
        destination_kks: destination,
        sys: code(row.sys ?? row.SYS),
        name_en: String(row.name_en ?? row.NAME_ENG ?? "").trim(),
        name_vi: String(row.name_vi ?? row.NAME_VI ?? "").trim(),
      };
    })
    .filter(Boolean);

  const outgoing = new Map();
  const incoming = new Map();
  const capGroups = new Map();
  for (const cable of cables) {
    if (!outgoing.has(cable.source_mc)) outgoing.set(cable.source_mc, []);
    outgoing.get(cable.source_mc).push(cable);
    if (!incoming.has(cable.destination_kks)) incoming.set(cable.destination_kks, []);
    incoming.get(cable.destination_kks).push(cable);
    if (!capGroups.has(cable.cap)) capGroups.set(cable.cap, []);
    capGroups.get(cable.cap).push(cable);
  }
  const capIndex = new Map(
    [...capGroups].filter(([, matches]) => matches.length === 1).map(([cap, matches]) => [cap, matches[0]]),
  );
  const nodes = new Set([...outgoing.keys(), ...incoming.keys()]);
  return { cables, outgoing, incoming, capIndex, capGroups, nodes };
}

function walk(graph, startNodes, direction, options = {}) {
  const maxDepth = options.maxDepth ?? 40;
  const maxNodes = options.maxNodes ?? 5000;
  const queue = [...startNodes];
  const seenNodes = new Set(queue.filter(Boolean));
  const seenCables = new Set();
  const found = [];
  const depths = new Map([...seenNodes].map((node) => [node, 0]));
  while (queue.length && seenNodes.size <= maxNodes) {
    const node = queue.shift();
    const depth = depths.get(node) || 0;
    if (depth >= maxDepth) continue;
    const edges = direction === "upstream"
      ? graph.incoming.get(node) || []
      : graph.outgoing.get(node) || [];
    for (const edge of edges) {
      const key = String(edge.id);
      if (!seenCables.has(key)) {
        seenCables.add(key);
        found.push(edge);
      }
      const nextNode = direction === "upstream" ? edge.source_mc : edge.destination_kks;
      if (!seenNodes.has(nextNode)) {
        if (seenNodes.size >= maxNodes) continue;
        seenNodes.add(nextNode);
        depths.set(nextNode, depth + 1);
        queue.push(nextNode);
      }
    }
  }
  return found;
}

/** Exact KKS: one equipment record plus every cable terminating at that KKS. */
export function searchByKKS(kks, equipmentRows = [], cableRows = []) {
  const key = code(kks);
  if (!key) return null;
  const equipment = equipmentRows.find((row) => code(row.kks ?? row.KKS) === key) || {
    kks: key,
  };
  const cables = cableRows
    .map((row) => ({ ...row, _cap: code(row.cap ?? row.CAP), _destination: code(row.destination_kks ?? row.DESTINATION_KKS ?? row.kks ?? row.KKS) }))
    .filter((row) => row._destination === key);
  return { equipment, cables };
}

/** CAP lookup: return the selected cable and its connected upstream/downstream chain. */
export function searchByCAP(cap, graph, options = {}) {
  const key = code(cap);
  const selected = graph?.capIndex?.get(key);
  if (!selected) return null;
  // Traverse the connected electrical chain in both directions from both cable ends.
  // This intentionally includes sibling branches attached to intermediate cabinets.
  const upstream = walk(graph, [selected.source_mc, selected.destination_kks], "upstream", options);
  const downstream = walk(graph, [selected.source_mc, selected.destination_kks], "downstream", options);
  const byId = new Map();
  for (const cable of [...upstream, selected, ...downstream]) byId.set(String(cable.id), cable);
  return { selectedCable: selected, cables: [...byId.values()] };
}

/** MC lookup: all direct feeds and every reachable downstream branch. */
export function searchByMC(mc, graph, options = {}) {
  const key = code(mc);
  if (!key) return [];
  const direct = graph?.outgoing?.get(key) || [];
  const downstream = options.traverse
    ? walk(graph, [key], "downstream", options)
    : [];
  const byId = new Map();
  for (const cable of [...direct, ...downstream]) byId.set(String(cable.id), cable);
  return [...byId.values()];
}

/** Cabinet lookup: trace all upstream feeds and downstream branches. */
function collectCabinetCables(kks, graph, options = {}) {
  const root = code(kks);
  if (!root || !graph) return { cables: [], nodes: new Map(), levels: new Map(), truncated: false };
  const maxDepth = options.maxDepth ?? 30;
  const maxNodes = options.maxNodes ?? 2000;
  const nodes = new Map([[root, 0]]);
  const edges = new Map();
  const upstreamNodes = new Set([root]);
  const upstreamQueue = [{ node: root, depth: 0 }];
  let truncated = false;

  // First establish the complete upstream side. This set is the spine from
  // the source(s) to the cabinet being queried.
  while (upstreamQueue.length) {
    const { node, depth } = upstreamQueue.shift();
    const incoming = graph.incoming.get(node) || [];
    if (depth >= maxDepth) {
      if (incoming.length) truncated = true;
      continue;
    }
    for (const cable of incoming) {
      edges.set(String(cable.id), cable);
      const source = cable.source_mc;
      if (!upstreamNodes.has(source)) {
        if (nodes.size >= maxNodes) {
          truncated = true;
          continue;
        }
        upstreamNodes.add(source);
        nodes.set(source, (nodes.get(node) ?? 0) - 1);
        upstreamQueue.push({ node: source, depth: depth + 1 });
      }
    }
  }

  // Traverse the complete directed component before applying the cabinet-only
  // rendering policy. This preserves graph-only intermediate nodes and lets a
  // branch cabinet such as GH009 reach its confirmed downstream merge nodes.
  const downstreamQueue = [...upstreamNodes].map((node) => ({ node, depth: 0 }));
  const expandedDownstream = new Set();
  while (downstreamQueue.length) {
    const { node, depth } = downstreamQueue.shift();
    if (expandedDownstream.has(node)) continue;
    expandedDownstream.add(node);
    const outgoing = graph.outgoing.get(node) || [];
    if (depth >= maxDepth) {
      if (outgoing.length) truncated = true;
      continue;
    }
    for (const cable of outgoing) {
      edges.set(String(cable.id), cable);
      const destination = cable.destination_kks;
      if (!nodes.has(destination)) {
        if (nodes.size >= maxNodes) {
          truncated = true;
          continue;
        }
        nodes.set(destination, (nodes.get(node) ?? 0) + 1);
      }
      if (!expandedDownstream.has(destination)) {
        downstreamQueue.push({ node: destination, depth: depth + 1 });
      }
    }
  }

  // Some graph-only branch nodes have no incoming edge of their own. For
  // display, optionally collect the full undirected connected component so
  // the user can see the merge point and neighboring branches. Edge direction
  // is preserved in the returned edges; this pass is never used for source
  // tracing.
  if (options.includeRelated) {
    const relatedQueue = [root];
    const relatedSeen = new Set();
    while (relatedQueue.length) {
      const node = relatedQueue.shift();
      if (relatedSeen.has(node)) continue;
      relatedSeen.add(node);
      const incident = [
        ...(graph.incoming.get(node) || []),
        ...(graph.outgoing.get(node) || []),
      ];
      for (const cable of incident) {
        edges.set(String(cable.id), cable);
        const other = cable.source_mc === node ? cable.destination_kks : cable.source_mc;
        if (!nodes.has(other)) {
          if (nodes.size >= maxNodes) {
            truncated = true;
            continue;
          }
          const currentLevel = nodes.get(node) ?? 0;
          nodes.set(other, currentLevel + (cable.source_mc === node ? 1 : -1));
        }
        if (!relatedSeen.has(other)) relatedQueue.push(other);
      }
    }
  }

  return { cables: [...edges.values()], nodes, levels: nodes, truncated };
}

export function searchCabinet(kks, graph, options = {}) {
  const collected = collectCabinetCables(kks, graph, options);
  if (!options.cabinetOnly) return collected.cables;
  const allowedNodes = new Set([...collected.nodes.keys()].filter((node) => (
    String(node).toUpperCase().startsWith("33BKB")
    || !(graph.incoming.get(node) || []).length
  )));
  return collected.cables.filter((cable) => (
    allowedNodes.has(cable.source_mc) && allowedNodes.has(cable.destination_kks)
  ));
}

/** Find the first source nodes by walking incoming cable relations. */
export function findUpstreamSources(kks, graph, options = {}) {
  const root = code(kks);
  if (!root || !graph) return { roots: [], cables: [], truncated: false };
  const maxDepth = options.maxDepth ?? 20;
  const maxNodes = options.maxNodes ?? 500;
  const queue = [{ node: root, depth: 0 }];
  const seenNodes = new Set([root]);
  const seenCables = new Set();
  const roots = new Set();
  const cables = [];
  let truncated = false;

  while (queue.length) {
    const { node, depth } = queue.shift();
    const incoming = graph.incoming.get(node) || [];
    if (!incoming.length || depth >= maxDepth) {
      roots.add(node);
      if (depth >= maxDepth && incoming.length) truncated = true;
      continue;
    }
    let advanced = false;
    let cycleDetected = false;
    for (const cable of incoming) {
      const key = String(cable.id);
      if (!seenCables.has(key)) {
        seenCables.add(key);
        cables.push(cable);
      }
      const source = cable.source_mc;
      if (!seenNodes.has(source)) {
        if (seenNodes.size >= maxNodes) {
          truncated = true;
          continue;
        }
        seenNodes.add(source);
        queue.push({ node: source, depth: depth + 1 });
        advanced = true;
      } else {
        cycleDetected = true;
      }
    }
    // A node whose incoming edges only point to visited nodes is part of a
    // cycle, not a source. Leave it unresolved unless another path reaches a
    // genuine root MC.
    if (!advanced && !cycleDetected) roots.add(node);
  }

  return { roots: [...roots], cables, truncated };
}

/**
 * Builds a bounded layered view for a cabinet. The graph keeps separate
 * upstream/downstream states so a branching cable network is not flattened
 * into one guessed linear chain.
 */
export function buildCabinetDiagram(kks, graph, equipmentRows = [], options = {}) {
  const root = code(kks);
  if (!root || !graph) return { root, nodes: [], edges: [], levels: [] };

  const equipmentByKks = new Map(
    equipmentRows.map((row) => [code(row.kks ?? row.KKS), row]),
  );
  const collected = collectCabinetCables(root, graph, options);
  const allowedNodes = options.cabinetOnly
    ? new Set([...collected.nodes.keys()].filter((node) => (
      String(node).toUpperCase().startsWith("33BKB")
      || !(graph.incoming.get(node) || []).length
    )))
    : new Set(collected.nodes.keys());
  const nodes = new Map(
    [...collected.nodes]
      .filter(([node]) => allowedNodes.has(node))
      .map(([node, level]) => [node, { id: node, kks: node, level }]),
  );

  const resultNodes = [...nodes.values()].map((node) => {
    const equipment = equipmentByKks.get(node.kks);
    const isCabinet = typeof options.isCabinetNode === "function"
      ? options.isCabinetNode(node.kks, equipment)
      : node.kks.includes("3BKB");
    const isSource = node.kks !== root && !isCabinet && !(graph.incoming.get(node.kks) || []).length;
    return {
      ...node,
      name_vi: equipment?.name_vi || "",
      name_en: equipment?.name_en || "",
      role: node.kks === root ? "cabinet" : isSource ? "source" : isCabinet ? "cabinet" : "load",
    };
  });
  const levels = [...new Set(resultNodes.map((node) => node.level))].sort((a, b) => a - b);
  return {
    root,
    nodes: resultNodes,
    edges: collected.cables
      .filter((cable) => allowedNodes.has(cable.source_mc) && allowedNodes.has(cable.destination_kks))
      .map((cable) => ({
      id: String(cable.id),
      cap: cable.cap,
      source: cable.source_mc,
      destination: cable.destination_kks,
      name_vi: cable.name_vi,
      name_en: cable.name_en,
      })),
    levels,
    truncated: collected.truncated,
  };
}
