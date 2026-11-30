import { normalizeCI, normalizeText } from "./normalize.js";
import { buildCabinetDiagram, findUpstreamSources, searchCabinet } from "./sourceGraph.js";

function isCabinetNode(kks) {
  // Source diagrams are intentionally limited to the confirmed 33BKB
  // cabinet family. Equipment metadata must not broaden that scope to loads.
  return normalizeText(kks).startsWith("33BKB");
}

function uniqueRows(rows) {
  return [...new Map(rows.map((row) => [String(row.id), row])).values()];
}

function isConvergingBranchRoot(node, graph) {
  return (graph.outgoing.get(node) || []).some((edge) => {
    const incoming = graph.incoming.get(edge.destination_kks) || [];
    return incoming.some((candidate) => candidate.source_mc !== node);
  });
}

function directCatalogFields(equipment, directCables, equipmentByKks, graph) {
  const directSources = [...new Set(directCables.map((cable) => cable.source_mc))];
  const directMcCandidates = directSources.filter((source) => (
    !isCabinetNode(source)
    && !(graph.incoming.get(source) || []).length
  ));
  const directMc = directMcCandidates.length === 1 ? directMcCandidates[0] : "";
  const rootTrace = findUpstreamSources(equipment.kks, graph, { maxDepth: 30, maxNodes: 500 });
  const rootSources = [...new Set(rootTrace.roots.filter((source) => (
    !isCabinetNode(source) && !isConvergingBranchRoot(source, graph)
  )))];
  // A system has one origin breaker. Multiple distinct roots mean that the
  // available graph is incomplete or spans multiple systems, so do not pick
  // one arbitrarily and do not label an intermediate cabinet as a source.
  const originSource = !rootTrace.truncated && rootSources.length === 1 ? rootSources[0] : "";
  const hasGraphEdges = directCables.length > 0 || (graph.outgoing.get(equipment.kks) || []).length > 0;
  const sourceNames = originSource
    ? [originSource]
      .map((source) => equipmentByKks.get(source))
      .filter(Boolean)
      .map((source) => source.name_vi || source.name_en)
      .filter(Boolean)
    : [];
  const sourceMcLabel = !directMc && originSource && !isCabinetNode(originSource)
    ? originSource
    : "";
  return {
    kks: equipment.kks,
    name_en: equipment.name_en || "",
    name_vi: equipment.name_vi || "",
    detail_info: equipment.detail_info ?? "",
    // CAP results start from the cable row, so carry the authoritative
    // equipment value across explicitly. Do not replace it with cable data.
    p: equipment.p ?? equipment.power ?? "",
    power: equipment.power ?? equipment.p ?? "",
    cap: directCables[0]?.cap || "",
    caps: directCables.map((cable) => cable.cap),
    directSource: directSources.join(", "),
    directSources,
    rootSourceBreaker: originSource,
    mc: directMc || "—",
    mc_names: directMc ? sourceNames : [],
    mc_source_label: sourceMcLabel,
    mc_source_unknown: Boolean(hasGraphEdges && !directMc && !sourceMcLabel),
  };
}

export function resolveCapDestination(cap, cables = [], devices = []) {
  const key = normalizeText(cap);
  const matches = cables.filter((cable) => normalizeText(cable.cap ?? cable.CAP) === key);
  if (matches.length !== 1) {
    return {
      searchMode: "cap",
      searchedCap: key,
      ambiguous: matches.length > 1,
      destinationKKS: "",
      currentDeviceKKS: "",
      highlightCap: key,
      highlightNodeKKS: "",
    };
  }
  const edge = matches[0];
  const destinationKKS = normalizeText(edge.destination_kks ?? edge.DESTINATION_KKS);
  return {
    searchMode: "cap",
    searchedCap: key,
    sourceKKS: normalizeText(edge.source_mc ?? edge.SOURCE_MC),
    destinationKKS,
    currentDeviceKKS: destinationKKS,
    highlightCap: key,
    highlightNodeKKS: destinationKKS,
    device: devices.find((row) => normalizeText(row.kks ?? row.KKS) === destinationKKS) || null,
    edge,
    ambiguous: false,
  };
}

export function shouldShowCabinetDiagram({ searchMode, result }) {
  if (!result?._diagram) return false;
  if (searchMode === "exact_kks") return result._catalogType === "cabinet";
  if (searchMode === "cap") {
    return result._catalogType === "cabinet" && Boolean(result._highlightCap);
  }
  if (searchMode === "mc") return result._catalogType === "cabinet";
  return false;
}

export function buildSearchResult({ q, type, devices, ciData, ciMap, catalog }) {
  if (!q) return { results: [], highlight: [], selectedDevice: null, searchMode: null };

  const keywords = q.split(",").map((value) => value.trim().toUpperCase()).filter(Boolean);

  if (type === "device") {
    const key = normalizeText(keywords[0]);
    if (catalog?.equipment?.length || catalog?.graph?.cables?.length) {
      const equipment = catalog.equipment || [];
      const equipmentByKks = new Map(
        equipment.map((row) => [normalizeText(row.kks ?? row.KKS), row]),
      );
      const exactEquipment = equipmentByKks.get(key);
      const exactCable = catalog.graph?.capIndex?.get(key);
      const capMatches = catalog.graph?.capGroups?.get(key) || [];
      const graphNode = catalog.graph?.nodes?.has(key)
        || catalog.graph?.incoming?.has(key)
        || catalog.graph?.outgoing?.has(key);

      if (exactEquipment) {
        const directCables = catalog.graph.incoming.get(key) || [];
        const graphNodeIsCabinet = isCabinetNode(key, exactEquipment);
        const connected = graphNode && graphNodeIsCabinet;
        const graphOptions = {
          maxDepth: 30,
          maxNodes: 2000,
          cabinetOnly: graphNodeIsCabinet,
          includeRelated: false,
        };
        return {
          results: [{
            ...exactEquipment,
            ...directCatalogFields(exactEquipment, directCables, equipmentByKks, catalog.graph),
            _catalogType: connected ? "cabinet" : "kks",
            _searchMode: "exact_kks",
            _cables: connected
              ? uniqueRows(searchCabinet(key, catalog.graph, graphOptions))
              : [],
            _diagram: connected
              ? buildCabinetDiagram(key, catalog.graph, equipment, { ...graphOptions, isCabinetNode })
              : null,
            _diagramRoot: connected ? key : null,
            _graphMessage: graphNode && !graphNodeIsCabinet
              ? "Thiết bị này không thuộc nhóm tủ tra cứu sơ đồ nguồn cấp."
              : "",
          }],
          highlight: keywords,
          selectedDevice: null,
          searchMode: "exact_kks",
        };
      }

      if (exactCable) {
        const resolved = resolveCapDestination(key, catalog.graph.cables, equipment);
        const destination = resolved.device || equipmentByKks.get(resolved.destinationKKS) || (
          resolved.destinationKKS && catalog.graph.nodes?.has(resolved.destinationKKS)
            ? { kks: resolved.destinationKKS }
            : null
        );
        const diagramRoot = resolved.destinationKKS || resolved.sourceKKS;
        const graphNodeIsCabinet = isCabinetNode(diagramRoot, destination);
        const graphOptions = {
          maxDepth: 30,
          maxNodes: 2000,
          cabinetOnly: graphNodeIsCabinet,
          includeRelated: false,
        };
        const diagram = diagramRoot && graphNodeIsCabinet
          ? buildCabinetDiagram(diagramRoot, catalog.graph, equipment, { ...graphOptions, isCabinetNode })
          : null;
        const destinationDirectCables = catalog.graph.incoming.get(resolved.destinationKKS) || [];
        const destinationFields = destination
          ? directCatalogFields(destination, destinationDirectCables, equipmentByKks, catalog.graph)
          : { rootSourceBreaker: "", mc_names: [], mc_source_unknown: true };
        return {
          results: [{
            ...exactCable,
            ...destinationFields,
            kks: resolved.destinationKKS,
            directSource: resolved.sourceKKS,
            directSources: [resolved.sourceKKS],
            mc: destinationFields.mc || "—",
            name_en: destination?.name_en || exactCable.name_en || "",
            name_vi: destination?.name_vi || exactCable.name_vi || "",
            _catalogType: diagram ? "cabinet" : "cap",
            _searchMode: "cap",
            _resultKind: "cable",
            searchedCap: resolved.searchedCap,
            sourceKKS: resolved.sourceKKS,
            destinationKKS: resolved.destinationKKS,
            currentDeviceKKS: resolved.currentDeviceKKS,
            _highlightCap: resolved.highlightCap,
            _highlightNodeKKS: resolved.highlightNodeKKS,
            _diagramRoot: diagramRoot || null,
            _diagram: diagram,
            _cables: diagram
              ? uniqueRows(searchCabinet(diagramRoot, catalog.graph, graphOptions))
              : [exactCable],
            _graphMessage: !diagram && resolved.destinationKKS
              ? "Thiết bị này không thuộc nhóm tủ tra cứu sơ đồ nguồn cấp."
              : "",
          }],
          highlight: keywords,
          selectedDevice: null,
          searchMode: "cap",
        };
      }

      // A node can exist in the cable catalog before its equipment row is
      // present. Keep it searchable by using only the graph identity; this
      // does not create or persist fake equipment.
      if (!exactEquipment && graphNode) {
        const graphDevice = { kks: key };
        const directCables = catalog.graph.incoming.get(key) || [];
        const hasIncoming = catalog.graph.incoming.has(key);
        const graphNodeIsCabinet = isCabinetNode(key, equipmentByKks.get(key));
        const graphOptions = {
          maxDepth: 30,
          maxNodes: 2000,
          cabinetOnly: graphNodeIsCabinet,
          includeRelated: graphNodeIsCabinet,
        };
        if (!graphNodeIsCabinet) {
          return {
            results: [{
              ...graphDevice,
              ...directCatalogFields(graphDevice, directCables, equipmentByKks, catalog.graph),
              kks: key,
              _catalogType: "kks",
              _searchMode: "exact_kks",
              _cables: [],
              _diagram: null,
              _graphMessage: "Thiết bị này không thuộc nhóm tủ tra cứu sơ đồ nguồn cấp.",
            }],
            highlight: keywords,
            selectedDevice: null,
            searchMode: "exact_kks",
          };
        }
        const graphSearchMode = hasIncoming || graphNodeIsCabinet ? "exact_kks" : "mc";
        return {
          results: [{
            ...graphDevice,
            ...directCatalogFields(graphDevice, directCables, equipmentByKks, catalog.graph),
            kks: key,
            _catalogType: "cabinet",
            _searchMode: graphSearchMode,
            _cables: uniqueRows(searchCabinet(key, catalog.graph, graphOptions)),
            _diagram: buildCabinetDiagram(key, catalog.graph, equipment, { ...graphOptions, isCabinetNode }),
            _diagramRoot: key,
            _highlightNodeKKS: key,
          }],
          highlight: keywords,
          selectedDevice: null,
          searchMode: graphSearchMode,
        };
      }

      if (capMatches.length > 1) {
        return {
          results: [{
            kks: "",
            cap: key,
            name_vi: "CAP trùng mã - cần kiểm tra dữ liệu",
            _catalogType: "cap",
            _searchMode: "cap",
            _resultKind: "ambiguous_cable",
            _highlightCap: key,
            _cables: [],
            _diagram: null,
          }],
          highlight: keywords,
          selectedDevice: null,
          searchMode: "cap",
        };
      }

    }

    const filtered = devices.filter((device) => {
      if (device._searchText) return device._searchText.includes(key);
      return (
        device.kks?.includes(key) ||
        device.cap?.includes(key) ||
        device.tu?.includes(key) ||
        device.mc?.includes(key) ||
        normalizeText(device.name_vi).includes(key) ||
        normalizeText(device.name_en).includes(key) ||
        normalizeText(device.p).includes(key) ||
        normalizeText(device.power).includes(key)
      );
    });
    const exactLegacy = filtered.some((device) => normalizeText(device.kks) === key);
    return {
      results: filtered.slice(0, 50).map((device) => ({
        ...device,
        _searchMode: exactLegacy && normalizeText(device.kks) === key ? "exact_kks" : "fuzzy",
      })),
      highlight: keywords,
      selectedDevice: null,
      searchMode: exactLegacy ? "exact_kks" : "fuzzy",
    };
  }

  if (type === "ci") {
    if (keywords.length === 1 && ciData.tus?.[keywords[0]]) {
      const key = keywords[0];
      const tuData = ciData.tus[key];
      const list = tuData.devices.map((device, index) => ({
        ...normalizeCI(device, { tu: key, vitri: tuData.vitri, mc: tuData.mc }),
        _id: `${key}_${index}`,
      }));
      return { results: list, highlight: keywords, selectedDevice: null, searchMode: "ci" };
    }

    const ciResults = keywords.map((key) => ciMap[key]).filter(Boolean);
    if (ciResults.length > 0) {
      return {
        results: ciResults,
        highlight: keywords,
        selectedDevice: ciResults[0],
        searchMode: "ci",
      };
    }
    return { results: [], highlight: keywords, selectedDevice: null, searchMode: "ci" };
  }

  return { results: [], highlight: [], selectedDevice: null, searchMode: null };
}
