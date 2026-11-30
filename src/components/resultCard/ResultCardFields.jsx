import React from "react";
import { icons } from "./constants";
import { grid, cardField, labelStyle, valueStyle } from "./styles";
import { highlightText } from "./highlight";

export default function ResultCardFields({ device, fields, labels, highlight }) {
  return (
    <div style={grid}>
      {fields.map((key) => {
        const value = device[key];
        return (
          <div key={key} style={cardField}>
            <div style={labelStyle}>
              {icons[key]} {labels[key]}
            </div>
            <div style={{ ...valueStyle, opacity: value ? 1 : 0.4 }}>
              {key === "cap" && device.caps?.length ? (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginTop: "6px",
                  }}
                >
                  {device.caps.map((c, i) => (
                    <div
                      key={i}
                      style={{
                        background: "#eef4f1",
                        border: "1px solid #c9d4d0",
                        padding: "6px 10px",
                        borderRadius: "10px",
                        fontSize: "13px",
                        color: "#1e3a8a",
                      }}
                      dangerouslySetInnerHTML={{
                        __html: highlightText(c, highlight),
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div
                  dangerouslySetInnerHTML={{
                    __html: highlightText(value || "—", highlight),
                  }}
                />
              )}
              {key === "mc" && device.mc_names?.length > 0 && (
                <div style={{ marginTop: 4, fontSize: 12, opacity: 0.75 }}>
                  {device.mc_names.join("; ")}
                </div>
              )}
              {key === "mc" && device.mc_source_label && (
                <div style={{ marginTop: 4, fontSize: 12, color: "#475569" }}>
                  MC nguồn cấp: {device.mc_source_label}
                </div>
              )}
              {key === "mc" && device.mc_source_unknown && (
                <div style={{ marginTop: 4, fontSize: 12, color: "#92400e" }}>
                  Chưa xác định từ catalog nguồn cấp.
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
