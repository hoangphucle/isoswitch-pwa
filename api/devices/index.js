import { getSupabaseAdmin } from "../lib/supabaseAdmin.js";
import { json, readJsonBody, requireUser } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return json(res, 405, { error: "Method not allowed" });
  }

  const auth = requireUser(req);
  if (auth.error) {
    return json(res, auth.error.status, { error: auth.error.message });
  }

  try {
    const body = await readJsonBody(req);
    const payload = {
      kks: String(body.kks || "").toUpperCase().trim(),
      cap: String(body.cap || "").toUpperCase().trim(),
      mc: String(body.mc || "").toUpperCase().trim(),
      name_en: body.name_en || "",
      name_vi: body.name_vi || "",
      p: body.p || "",
      detail_info: body.detail_info || "",
      created_by: auth.user.username,
      created_at: body.created_at || new Date().toISOString(),
    };

    if (!payload.kks || !payload.cap) {
      return json(res, 400, { error: "Thiếu KKS hoặc CAP" });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("devices")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      console.error(error);
      return json(res, 409, { error: "Thiết bị đã tồn tại" });
    }

    return json(res, 200, { device: data });
  } catch (err) {
    console.error(err);
    return json(res, 500, { error: "Lỗi máy chủ" });
  }
}
