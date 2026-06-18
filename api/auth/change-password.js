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
    const { currentPassword, newPassword } = await readJsonBody(req);

    if (!currentPassword || !newPassword) {
      return json(res, 400, { error: "Thiếu thông tin mật khẩu" });
    }

    if (newPassword.length < 6) {
      return json(res, 400, { error: "Mật khẩu mới tối thiểu 6 ký tự" });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("users")
      .select("id")
      .eq("id", auth.user.id)
      .eq("password", currentPassword)
      .single();

    if (error || !data) {
      return json(res, 401, { error: "Mật khẩu hiện tại không đúng" });
    }

    const { data: updatedUser, error: updateError } = await supabase
      .from("users")
      .update({ password: newPassword })
      .eq("id", auth.user.id)
      .select("id, username, role, created_at")
      .single();

    if (updateError) {
      console.error(updateError);
      return json(res, 500, { error: "Không đổi được mật khẩu" });
    }

    return json(res, 200, { user: updatedUser });
  } catch (err) {
    console.error(err);
    return json(res, 500, { error: "Lỗi máy chủ" });
  }
}
