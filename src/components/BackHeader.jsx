import React from "react";

export default function BackHeader({ title, onBack }) {
  return (
    <div
      className="back-header"
      onClick={onBack}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onBack()}
      aria-label={`Back to ${title}`}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        cursor: "pointer",
        padding: "6px 0",
        marginBottom: 8,
        color: "#1e3a8a",
        userSelect: "none",
        width: "100%",
      }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flex: "0 0 20px" }}
      >
        <path
          d="M15 18l-6-6 6-6"
          stroke="#1e3a8a"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div style={{ fontWeight: 800, fontSize: 15 }}>{title}</div>
    </div>
  );
}
