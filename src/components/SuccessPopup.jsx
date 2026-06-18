import React from "react";

export default function SuccessPopup({ message }) {
  if (!message) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,.38)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 99999,
        backdropFilter: "blur(4px)",
      }}
    >
      <div
        style={{
          background: "#ffffff",
          color: "#0f172a",
          padding: "22px 34px",
          borderRadius: 16,
          border: "1px solid #dbe7f3",
          fontSize: 18,
          fontWeight: 700,
          boxShadow: "0 24px 70px rgba(15,23,42,.22)",
        }}
      >
        {message}
      </div>
    </div>
  );
}
