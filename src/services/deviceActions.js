import supabase from "../lib/supabase";
import { getSessionUsername } from "../lib/auth";

export async function insertDevice(devicePayload) {
  const { data, error } = await supabase
    .from("devices")
    .insert(devicePayload)
    .select("*")
    .single();

  if (error) {
    console.error(error);
    return { ok: false, error: "Thiết bị đã tồn tại" };
  }

  return { ok: true, device: data };
}

export async function insertComment({ device_mc, device_kks, comment, author }) {
  const payload = {
    device_mc: String(device_mc || "").toUpperCase().trim(),
    ...(device_kks ? { device_kks: String(device_kks).toUpperCase().trim() } : {}),
    author: author || getSessionUsername(),
    comment,
  };

  let { error } = await supabase.from("device_comments").insert(payload);
  if (error && payload.device_kks && error.message?.includes("device_kks")) {
    const legacyPayload = { ...payload };
    delete legacyPayload.device_kks;
    ({ error } = await supabase.from("device_comments").insert(legacyPayload));
  }

  if (error) {
    console.error(error);
    return { ok: false, error: "Không lưu được ghi chú" };
  }

  return { ok: true };
}

export async function submitDeviceEdit(payload) {
  const { error } = await supabase.from("device_edits").insert({
    ...payload,
    status: "pending",
    author: payload.author || getSessionUsername(),
  });

  if (error) {
    console.error(error);
    return { ok: false, error: "Không gửi được" };
  }

  return { ok: true };
}
