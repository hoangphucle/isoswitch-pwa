function normalize(value) {
  return String(value || "").toUpperCase().trim();
}

export function matchesDeviceComment(comment, device) {
  if (normalize(comment?.device_mc) !== normalize(device?.mc)) return false;

  // Older rows have no KKS and remain visible for the legacy MC scope.
  if (!comment?.device_kks) return true;
  return normalize(comment.device_kks) === normalize(device?.kks);
}
