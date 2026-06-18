import { getBearerToken, verifySession } from "./session.js";
import { getSessionSecret } from "./supabaseAdmin.js";

export function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

export function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

export function requireUser(req) {
  const token = getBearerToken(req);
  const user = verifySession(token, getSessionSecret());
  if (!user) {
    return { error: { status: 401, message: "Chưa đăng nhập hoặc phiên hết hạn" } };
  }
  return { user };
}

export function requireAdmin(user) {
  if (user.role !== "admin") {
    return { error: { status: 403, message: "Chỉ admin mới được phép" } };
  }
  return {};
}
