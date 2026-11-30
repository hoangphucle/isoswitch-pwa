import React, { useState } from "react";
import ResultCardHeader from "./resultCard/ResultCardHeader";
import ResultCardFields from "./resultCard/ResultCardFields";
import DetailInfoSection from "./resultCard/DetailInfoSection";
import DeviceMetaSection from "./resultCard/DeviceMetaSection";
import DeviceEditSection from "./resultCard/DeviceEditSection";
import DeviceCommentsSection from "./resultCard/DeviceCommentsSection";
import CatalogGraphSection from "./resultCard/CatalogGraphSection";
import {
  fieldsDevice,
  fieldsCI,
  labelsDevice,
  labelsCI,
} from "./resultCard/constants";
import { cardWrap, editWrap } from "./resultCard/styles";

export default function ResultCard({
  device,
  highlight = [],
  type,
  onBack,
  user,
  onRequireLogin = () => {},
  searchMode,
}) {
  const [successMessage, setSuccessMessage] = useState("");
  const isDevice = type === "device";
  const fields = isDevice ? fieldsDevice : fieldsCI;
  const labels = isDevice ? labelsDevice : labelsCI;

  return (
    <div style={cardWrap}>
      {type === "ci" && (
        <button
          type="button"
          onClick={onBack}
          style={{
            marginBottom: 10,
            background: "#e0f2fe",
            color: "#075985",
            border: "1px solid #bae6fd",
            padding: "8px 12px",
            borderRadius: 10,
            cursor: "pointer",
            fontWeight: 800,
          }}
        >
          ← Quay lại danh sách
        </button>
      )}

      <ResultCardHeader type={type} device={device} />

      <ResultCardFields
        device={device}
        fields={fields}
        labels={labels}
        highlight={highlight}
      />

      {isDevice && <DetailInfoSection detailInfo={device.detail_info} />}
      <DeviceMetaSection device={device} />
      <CatalogGraphSection device={device} searchMode={searchMode} />

      {isDevice && (
        <div style={editWrap}>
          <DeviceEditSection
            device={device}
            user={user}
            onRequireLogin={onRequireLogin}
            onSuccess={(msg) => {
              setSuccessMessage(msg);
              setTimeout(() => setSuccessMessage(""), 1200);
            }}
          />
          <DeviceCommentsSection
            device={device}
            user={user}
            onRequireLogin={onRequireLogin}
          />
        </div>
      )}

      {successMessage && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            background: "#0f766e",
            color: "#fff",
            padding: "18px 28px",
            borderRadius: "18px",
            zIndex: 999999,
            fontWeight: 700,
            fontSize: "16px",
            boxShadow: "0 24px 60px rgba(15,23,42,.22)",
          }}
        >
          {successMessage}
        </div>
      )}
    </div>
  );
}
