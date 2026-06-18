import React from "react";
import { motion } from "framer-motion";
import BackHeader from "./BackHeader";
import SearchForm from "./SearchForm";
import ResultCard from "./ResultCard";
import { lookupTitle, lookupSub, layerVariants } from "../styles/appStyles";

export default function CISearchScreen({
  loading,
  results,
  highlight,
  selectedDevice,
  onBack,
  onSearch,
  onSelectDevice,
  onBackToList,
}) {
  return (
    <motion.div
      key="searchCI"
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={layerVariants}
      transition={{ duration: 0.28 }}
    >
      <BackHeader title="Trở về" onBack={onBack} />

      <div style={lookupTitle}>Tra cứu thông tin nguồn CI</div>
      <div style={lookupSub}>Tìm kiếm theo KKS• Mã cáp • Mã tủ</div>

      <SearchForm onSearch={(q) => onSearch(q, "ci")} />

      <div style={{ marginTop: "12px" }}>
        {loading && <div>Loading...</div>}
        {results.length === 0 && !loading && (
          <div className="empty-state">
            Nhập mã KKS hoặc mã cáp của phụ tải để tra cứu
            <br />
            Ngoài ra có thể nhập mã tủ để hiển thị toàn bộ phụ tải
          </div>
        )}
        {selectedDevice ? (
          <ResultCard
            device={selectedDevice}
            highlight={highlight}
            type="ci"
            onBack={onBackToList}
          />
        ) : (
          results.map((dev, i) => (
            <div
              className="ci-list-row"
              key={dev._id || i}
              onClick={() => onSelectDevice(dev)}
              onKeyDown={(e) => e.key === "Enter" && onSelectDevice(dev)}
              role="button"
              tabIndex={0}
            >
              ⚡ <b>{dev.cb || "—"}</b> — {dev.name || "—"}
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
