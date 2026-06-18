import { getSupabaseAdmin, getSessionSecret } from "../lib/supabaseAdmin.js";
import { signSession } from "../lib/session.js";
import { json, readJsonBody } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return json(res, 405, { error: "Method not allowed" });
  }

  try {
    const { username, password } = await readJsonBody(req);

    if (!username || !password) {
      return json(res, 400, { error: "Thiếu tài khoản hoặc mật khẩu" });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("users")
      .select("id, username, role, created_at")
      .eq("username", username.trim())
      .eq("password", password)
      .single();

    if (error || !data) {
      return json(res, 401, { error: "Sai tài khoản hoặc mật khẩu" });
    }

    const token = signSession(data, getSessionSecret());
    return json(res, 200, { user: data, token });
  } catch (err) {
    console.error(err);
    return json(res, 500, { error: "Lỗi máy chủ" });
  }
}
