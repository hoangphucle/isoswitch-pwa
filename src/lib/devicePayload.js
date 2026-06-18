import { usesTuPowerSchema } from "./supabase";

export function buildDeviceInsertPayload(form, username) {
  const kks = form.kks.toUpperCase().trim();
  const cable = (form.cap || "").toUpperCase().trim();
  const base = {
    kks,
    name_en: form.name_en || "",
    name_vi: form.name_vi || "",
    detail_info: form.detail_info || "",
    created_by: username || "admin",
    created_at: new Date().toISOString(),
  };

  if (usesTuPowerSchema) {
    return {
      ...base,
      tu: cable || kks,
      power: form.p || "",
    };
  }

  return {
    ...base,
    cap: cable,
    mc: (form.mc || "").toUpperCase().trim(),
    p: form.p || "",
  };
}
