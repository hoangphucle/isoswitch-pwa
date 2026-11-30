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
      device_mc: String(body.mc || body.device_mc || "").toUpperCase().trim(),
      mc: String(body.mc || "").toUpperCase().trim(),
      kks: String(body.kks || "").toUpperCase().trim(),
      cap: body.cap || "",
      name_en: body.name_en || "",
      name_vi: body.name_vi || "",
      p: body.p || "",
      detail_info: body.detail_info || "",
      before_snapshot: body.before_snapshot || null,
      after_snapshot: body.after_snapshot || null,
      protection_parameters: body.protection_parameters ?? { text: "" },
      author: auth.user.username,
      status: "pending",
    };

    if (!payload.kks) {
      return json(res, 400, { error: "Thiếu KKS" });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("device_edits")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      console.error(error);
      return json(res, 500, { error: "Không gửi được đề xuất" });
    }

    return json(res, 200, { edit: data });
  } catch (err) {
    console.error(err);
    return json(res, 500, { error: "Lỗi máy chủ" });
  }
}
