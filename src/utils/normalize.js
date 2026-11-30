export function formatProtectionParameters(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (item === null || item === undefined) return "";
        if (typeof item !== "object") return String(item);
        const name = item.parameter_name || item.name || item.label || "";
        const parameterValue = item.parameter_value ?? item.value ?? item.text ?? "";
        const unit = item.unit ? ` ${item.unit}` : "";
        if (name) return `${name}: ${parameterValue}${unit}`.trim();
        return JSON.stringify(item);
      })
      .filter(Boolean)
      .join("\n");
  }
  if (typeof value === "object") {
    if (typeof value.text === "string") return value.text;
    if (typeof value.value === "string") return value.value;
    return Object.entries(value)
      .map(([key, item]) => `${key}: ${typeof item === "string" ? item : JSON.stringify(item)}`)
      .join("\n");
  }
  return String(value);
}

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
    protection_parameters: formatProtectionParameters(d.protection_parameters),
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
