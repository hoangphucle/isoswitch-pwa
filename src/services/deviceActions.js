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

export async function insertComment({ device_mc, comment, author }) {
  const payload = {
    device_mc,
    author: author || getSessionUsername(),
    comment,
  };

  const { error } = await supabase.from("device_comments").insert(payload);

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
  });

  if (error) {
    console.error(error);
    return { ok: false, error: "Không gửi được" };
  }

  return { ok: true };
}
