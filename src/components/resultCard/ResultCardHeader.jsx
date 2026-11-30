import React from "react";
import { header, title, subtitle, liveBadge } from "./styles";

export default function ResultCardHeader({ type, device }) {
  return (
    <div style={header}>
      <div>
        {type === "device" ? (
          <>
            <div style={title}>⚙ {device.name_en || device.name_vi || device.kks || "UNKNOWN DEVICE"}</div>
            <div style={subtitle}>{device.name_vi || device.kks || "⚠ Chưa cập nhật"}</div>
          </>
        ) : (
          <>
            <div style={title}>⚙ {device.name || "THIẾT BỊ"}</div>
            <div style={subtitle}>tracuunhanh CI Information</div>
          </>
        )}
      </div>
      <div style={liveBadge}>LIVE</div>
    </div>
  );
}
