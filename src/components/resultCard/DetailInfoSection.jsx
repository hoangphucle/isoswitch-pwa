import React, { useState } from "react";

export default function DetailInfoSection({ detailInfo }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      style={{
        marginTop: "14px",
        borderTop: "1px solid #e2e8f0",
        paddingTop: "12px",
      }}
    >
      <div
        onClick={() => setOpen(!open)}
        style={{
          cursor: "pointer",
          fontWeight: 700,
          color: "#334155",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>📘 Thông số liên động, bảo vệ</span>
        <span>{open ? "▲" : "▼"}</span>
      </div>
      {open && (
        <div
          style={{
            marginTop: "12px",
            whiteSpace: "pre-wrap",
            lineHeight: 1.7,
            color: "#334155",
            background: "#f5f7f2",
            padding: "12px",
            borderRadius: "12px",
          }}
        >
          {detailInfo || "Chưa có thông số liên động, bảo vệ"}
        </div>
      )}
    </div>
  );
}
