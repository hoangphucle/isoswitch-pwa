import React, { useState } from "react";
import {
  modalOverlay,
  modalBox,
  modalInput,
  saveBtn,
  cancelBtn,
} from "../styles/appStyles";

const emptyForm = {
  kks: "",
  cap: "",
  mc: "",
  name_en: "",
  name_vi: "",
  p: "",
  detail_info: "",
};

export default function AddDeviceModal({
  open,
  onClose,
  devices,
  username,
  onSaved,
}) {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSave = async () => {
    if (!form.kks || !form.cap) {
      alert("Thiếu KKS hoặc CAP");
      return;
    }

    const existed = devices.find(
      (d) =>
        d.kks === form.kks.toUpperCase().trim() &&
        d.mc === form.mc.toUpperCase().trim(),
    );

    if (existed) {
      alert("Thiết bị đã tồn tại");
      return;
    }

    setSubmitting(true);
    const ok = await onSaved(form);
    setSubmitting(false);

    if (!ok) return;

    setForm(emptyForm);
    onClose();
  };

  return (
    <div style={modalOverlay}>
      <div style={modalBox}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
          ➕ Thêm thiết bị mới
        </div>

        {[
          ["kks", "Mã KKS"],
          ["cap", "Mã cáp"],
          ["mc", "Mã máy cắt"],
          ["name_en", "Tên tiếng Anh"],
          ["name_vi", "Tên tiếng Việt"],
          ["p", "Công suất"],
        ].map(([key, placeholder]) => (
          <input
            key={key}
            placeholder={placeholder}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            style={modalInput}
          />
        ))}

        <textarea
          placeholder="Các thông số, liên động, bảo vệ"
          value={form.detail_info}
          onChange={(e) => setForm({ ...form, detail_info: e.target.value })}
          style={{
            ...modalInput,
            minHeight: "120px",
            maxHeight: "260px",
            resize: "vertical",
            fontFamily: "inherit",
          }}
        />

        <button
          type="button"
          onClick={handleSave}
          disabled={submitting}
          style={saveBtn}
        >
          {submitting ? "Đang lưu..." : "Lưu thiết bị"}
        </button>
        <button type="button" onClick={onClose} style={cancelBtn}>
          Đóng
        </button>
      </div>
    </div>
  );
}
