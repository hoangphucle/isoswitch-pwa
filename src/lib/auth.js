export const USER_SESSION_KEY = "user";

export function sanitizeUser(user) {
  if (!user) return null;
  const { password: _p, token: _t, ...safe } = user;
  return safe;
}

export function readUserFromSession() {
  try {
    const raw = sessionStorage.getItem(USER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      ...sanitizeUser(parsed),
      token: parsed.token || null,
    };
  } catch {
    sessionStorage.removeItem(USER_SESSION_KEY);
    return null;
  }
}

export function writeUserToSession(user, token = null) {
  if (!user) {
    sessionStorage.removeItem(USER_SESSION_KEY);
    return null;
  }

  const safe = {
    ...sanitizeUser(user),
    ...(token ? { token } : user.token ? { token: user.token } : {}),
  };

  sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(safe));
  return safe;
}

export function getSessionUsername() {
  return readUserFromSession()?.username || "Ẩn danh";
}

export function getSessionToken() {
  return readUserFromSession()?.token || null;
}

export function isAdmin(user) {
  return user?.role === "admin";
}
