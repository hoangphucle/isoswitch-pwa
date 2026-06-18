export function normalizeDevice(d) {
  const normalized = {
    id: d.id || "",
    mc: String(d.mc || "")
      .toUpperCase()
      .trim(),
    kks: String(d.kks || "")
      .toUpperCase()
      .trim(),
    cap: String(d.cap || d.tu || "")
      .toUpperCase()
      .trim(),
    tu: String(d.tu || d.cap || "")
      .toUpperCase()
      .trim(),
    name_en: String(d.name_en || "").trim(),
    name_vi: String(d.name_vi || "").trim(),
    p: String(d.p || d.power || "").trim(),
    power: String(d.power || d.p || "").trim(),
    detail_info: d.detail_info || "",
    created_by: d.created_by || "",
    created_at: d.created_at || "",
    updated_by: d.updated_by || "",
    updated_at: d.updated_at || "",
  };

  normalized._searchText = [
    normalized.kks,
    normalized.cap,
    normalized.tu,
    normalized.mc,
    normalized.name_vi,
    normalized.name_en,
    normalized.p,
    normalized.power,
  ]
    .map(normalizeText)
    .filter(Boolean)
    .join(" ");

  return normalized;
}

export function normalizeCI(d, tuData = {}) {
  return {
    kks: String(d.kks || "")
      .toUpperCase()
      .trim(),
    cap: String(d.cap || "")
      .toUpperCase()
      .trim(),
    cb: String(d.cb || "")
      .toUpperCase()
      .trim(),
    name: String(d.name || "")
      .toUpperCase()
      .trim(),
    p: String(d.p || "")
      .toUpperCase()
      .trim(),
    tu: String(tuData.tu || "")
      .toUpperCase()
      .trim(),
    vitri: String(tuData.vitri || "")
      .toUpperCase()
      .trim(),
    mc: String(tuData.mc || "")
      .toUpperCase()
      .trim(),
    kks_mc: String(d.kks_mc || "")
      .toUpperCase()
      .trim(),
    kks_load: String(d.kks_load || "")
      .toUpperCase()
      .trim(),
    note: String(d.note || "")
      .toUpperCase()
      .trim(),
    _id: `${tuData.tu}_${d.cb}`,
  };
}

export function normalizeText(text = "") {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .toUpperCase()
    .trim();
}
