import React from "react";
import { motion } from "framer-motion";
import BackHeader from "./BackHeader";
import SearchForm from "./SearchForm";
import ResultCard from "./ResultCard";
import {
  lookupTitle,
  lookupSub,
  addBtn,
  layerVariants,
} from "../styles/appStyles";

export default function DeviceSearchScreen({
  results,
  highlight,
  user,
  canAddDevice = false,
  devicesCount = 0,
  devicesError = "",
  devicesLimitWarning = false,
  catalogResultActive = false,
  devicesFromCache = false,
  devicesLastSyncedAt = null,
  devicesCacheWarning = false,
  devicesCacheOldWarning = false,
  onBack,
  onSearch,
  onAddDevice,
  onRequireLogin,
  catalog,
  searchMode,
}) {
  const lastSyncText = devicesLastSyncedAt
    ? new Date(devicesLastSyncedAt).toLocaleString("vi-VN", {
        hour12: false,
      })
    : "";

  return (
    <motion.div
      key="searchDevice"
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={layerVariants}
      transition={{ duration: 0.28 }}
    >
      <BackHeader title="Trở về" onBack={onBack} />

      <div style={lookupTitle}>Tra cứu nguồn thiết bị</div>
      <div style={lookupSub}>Tìm kiếm theo KKS • Cáp nguồn • Thiết bị</div>

      <SearchForm onSearch={(q) => onSearch(q, "device")} />

      {devicesError && (
        <div
          className="empty-state"
          style={{
            color: devicesFromCache ? "#b45309" : "#b91c1c",
            marginBottom: 8,
          }}
        >
          {devicesFromCache
            ? `📦 Đang sử dụng dữ liệu ngoại tuyến${lastSyncText ? ` (đồng bộ lần cuối: ${lastSyncText})` : ""}`
            : `❌ Không tải được danh sách thiết bị: ${devicesError}`}
        </div>
      )}

      {!devicesError && devicesCount === 0 && (
        <div className="empty-state" style={{ marginBottom: 8 }}>
          Đang tải thiết bị hoặc chưa có dữ liệu…
        </div>
      )}

      {devicesLimitWarning && !catalogResultActive && (
        <div
          className="empty-state"
          style={{ color: "#b45309", marginBottom: 8 }}
        >
          Danh sách thiết bị đã chạm giới hạn tải hiện tại. Một số kết quả có
          thể chưa hiển thị.
        </div>
      )}

      {devicesCacheWarning && (
        <div
          className="empty-state"
          style={{ color: "#b45309", marginBottom: 8 }}
        >
          {devicesCacheOldWarning
            ? "Dữ liệu thiết bị trong cache đã quá 7 ngày."
            : "Dữ liệu thiết bị trong cache đã quá 24 giờ."}
          {lastSyncText ? ` Cập nhật lần cuối: ${lastSyncText}.` : ""}
        </div>
      )}

      {catalog?.error && catalog?.fromCache && (
        <div className="empty-state" style={{ color: "#b45309", marginBottom: 8 }}>
          Đang dùng catalog chuẩn hóa ngoại tuyến (đồng bộ lần cuối: {catalog.lastSyncedAt ? new Date(catalog.lastSyncedAt).toLocaleString("vi-VN") : "chưa có"}).
        </div>
      )}

      {catalog?.error && !catalog?.fromCache && (
        <div className="empty-state" style={{ color: "#b91c1c", marginBottom: 8 }}>
          Không tải được catalog chuẩn hóa: {catalog.error}
        </div>
      )}

      {catalog?.syncing && !catalog?.equipmentCount && (
        <div className="empty-state" style={{ marginBottom: 8 }}>
          Đang tải catalog chuẩn hóa…
        </div>
      )}

      {canAddDevice && (
        <div className="device-search-actions">
        <button type="button" onClick={onAddDevice} style={addBtn} aria-label="Thêm thiết bị" title="Thêm thiết bị">
          <span aria-hidden="true">+</span>
          <span className="device-add-label">Thêm thiết bị</span>
        </button>
        </div>
      )}

      <div style={{ marginTop: "12px" }}>
        {results.length === 0 && (
          <div className="empty-state">Nhập mã KKS hoặc mã cáp</div>
        )}
        {results.map((dev) => (
          <ResultCard
            key={`${dev._catalogType || "legacy"}_${dev.id || dev.mc}_${dev.kks}_${dev.cap}`}
            device={dev}
            highlight={highlight}
            type="device"
            user={user}
            onRequireLogin={onRequireLogin}
            searchMode={searchMode}
          />
        ))}
      </div>
    </motion.div>
  );
}
