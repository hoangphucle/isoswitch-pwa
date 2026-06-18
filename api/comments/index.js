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
      device_mc: String(body.device_mc || "").toUpperCase().trim(),
      device_kks: String(body.device_kks || "").toUpperCase().trim() || null,
      author: auth.user.username,
      comment: String(body.comment || "").trim(),
    };

    if (!payload.device_mc || !payload.comment) {
      return json(res, 400, { error: "Thiếu thông tin ghi chú" });
    }

    const supabase = getSupabaseAdmin();
    let { data, error } = await supabase
      .from("device_comments")
      .insert(payload)
      .select("*")
      .single();

    if (error?.message?.includes("device_kks")) {
      const fallback = {
        device_mc: payload.device_mc,
        author: payload.author,
        comment: payload.comment,
      };
      ({ data, error } = await supabase
        .from("device_comments")
        .insert(fallback)
        .select("*")
        .single());
    }

    if (error) {
      console.error(error);
      return json(res, 500, { error: "Không lưu được ghi chú" });
    }

    return json(res, 200, { comment: data });
  } catch (err) {
    console.error(err);
    return json(res, 500, { error: "Lỗi máy chủ" });
  }
}
