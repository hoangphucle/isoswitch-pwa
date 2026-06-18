import React from "react";

function formatDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleString("vi-VN");
}

export default function DeviceMetaSection({ device }) {
  if (!device.created_by && !device.updated_by) return null;

  return (
    <div
      style={{
        marginTop: 14,
        paddingTop: 10,
        borderTop: "1px solid #e2e8f0",
        fontSize: 12,
        color: "#64748b",
        lineHeight: 1.7,
      }}
    >
      {device.created_by && (
        <div>
          👤 Tạo bởi:
          <b> {device.created_by}</b>
          {device.created_at && <> • {formatDate(device.created_at)}</>}
        </div>
      )}
      {device.updated_by && (
        <div>
          ✏️ Cập nhật:
          <b> {device.updated_by}</b>
          {device.updated_at && <> • {formatDate(device.updated_at)}</>}
        </div>
      )}
    </div>
  );
}
