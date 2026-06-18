import { normalizeCI, normalizeText } from "./normalize.js";

/**
 * Giữ nguyên luồng tra cứu:
 * - device: filter KKS/CAP/MC/tên, tối đa 50
 * - ci: 1 mã tủ → list; KKS/CAP (ciMap) → detail
 */
export function buildSearchResult({ q, type, devices, ciData, ciMap }) {
  if (!q) {
    return { results: [], highlight: [], selectedDevice: null };
  }

  const keywords = q
    .split(",")
    .map((k) => k.trim().toUpperCase())
    .filter(Boolean);

  if (type === "device") {
    const k = normalizeText(keywords[0]);
    const filtered = devices.filter((d) => {
      if (d._searchText) return d._searchText.includes(k);

      return (
        d.kks?.includes(k) ||
        d.cap?.includes(k) ||
        d.tu?.includes(k) ||
        d.mc?.includes(k) ||
        normalizeText(d.name_vi).includes(k) ||
        normalizeText(d.name_en).includes(k) ||
        normalizeText(d.p).includes(k) ||
        normalizeText(d.power).includes(k)
      );
    });

    return {
      results: filtered.slice(0, 50),
      highlight: keywords,
      selectedDevice: null,
    };
  }

  if (type === "ci") {
    if (keywords.length === 1 && ciData.tus?.[keywords[0]]) {
      const key = keywords[0];
      const tuData = ciData.tus[key];
      const list = tuData.devices.map((d, idx) => ({
        ...normalizeCI(d, {
          tu: key,
          vitri: tuData.vitri,
          mc: tuData.mc,
        }),
        _id: `${key}_${idx}`,
      }));

      return {
        results: list,
        highlight: keywords,
        selectedDevice: null,
      };
    }

    const ciResults = keywords.map((key) => ciMap[key]).filter(Boolean);

    if (ciResults.length > 0) {
      return {
        results: ciResults,
        highlight: keywords,
        selectedDevice: ciResults[0],
      };
    }

    return { results: [], highlight: keywords, selectedDevice: null };
  }

  return { results: [], highlight: [], selectedDevice: null };
}
