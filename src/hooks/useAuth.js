import { useCallback, useState } from "react";
import supabase from "../lib/supabase";
import { readUserFromSession, sanitizeUser, writeUserToSession } from "../lib/auth";

export function useAuth() {
  const [user, setUser] = useState(() => readUserFromSession());

  const login = useCallback(async (username, password) => {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("username", username.trim())
      .eq("password", password)
      .maybeSingle();

    if (error) {
      console.error("[login]", error);
      return { ok: false, error: "Không kết nối được máy chủ đăng nhập" };
    }

    if (!data) {
      return { ok: false, error: "Sai tài khoản hoặc mật khẩu" };
    }

    const safe = writeUserToSession(data);
    setUser(safe);
    return { ok: true, user: safe };
  }, []);

  const logout = useCallback(() => {
    writeUserToSession(null);
    setUser(null);
  }, []);

  const changePassword = useCallback(
    async ({ currentPassword, newPassword }) => {
      if (!user?.id) {
        return { ok: false, error: "Chưa đăng nhập" };
      }

      const { data, error } = await supabase
        .from("users")
        .select("id, username, role")
        .eq("id", user.id)
        .eq("password", currentPassword)
        .maybeSingle();

      if (error || !data) {
        return { ok: false, error: "Mật khẩu hiện tại không đúng" };
      }

      const { data: updatedUser, error: updateError } = await supabase
        .from("users")
        .update({ password: newPassword })
        .eq("id", user.id)
        .select("id, username, role")
        .maybeSingle();

      if (updateError) {
        console.error(updateError);
        return { ok: false, error: "Không đổi được mật khẩu" };
      }

      const safe = writeUserToSession(updatedUser || { ...user, ...data });
      setUser(safe);
      return { ok: true };
    },
    [user],
  );

  return { user, login, logout, changePassword, sanitizeUser };
}
