import React, { useState } from "react";
import {
  modalOverlay,
  modalBox,
  modalInput,
  saveBtn,
  cancelBtn,
  errorBox,
} from "../styles/appStyles";

const emptyForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ChangePasswordModal({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleClose = () => {
    setForm(emptyForm);
    setError("");
    onClose();
  };

  const handleSubmit = async () => {
    const currentPassword = form.currentPassword.trim();
    const newPassword = form.newPassword.trim();
    const confirmPassword = form.confirmPassword.trim();

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    if (newPassword.length < 6) {
      setError("Mật khẩu mới tối thiểu 6 ký tự");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }

    setSubmitting(true);
    setError("");
    const result = await onSubmit({ currentPassword, newPassword });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setForm(emptyForm);
    onClose(true);
  };

  return (
    <div style={modalOverlay}>
      <div style={modalBox}>
        <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>
          Đổi mật khẩu
        </div>
        {error && <div style={errorBox}>⚠ {error}</div>}
        <input
          type="password"
          placeholder="Mật khẩu hiện tại"
          value={form.currentPassword}
          onChange={(e) =>
            setForm({ ...form, currentPassword: e.target.value })
          }
          style={modalInput}
        />
        <input
          type="password"
          placeholder="Mật khẩu mới"
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          style={modalInput}
        />
        <input
          type="password"
          placeholder="Nhập lại mật khẩu mới"
          value={form.confirmPassword}
          onChange={(e) =>
            setForm({ ...form, confirmPassword: e.target.value })
          }
          style={modalInput}
        />
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          style={saveBtn}
        >
          {submitting ? "Đang lưu..." : "Lưu mật khẩu mới"}
        </button>
        <button type="button" onClick={handleClose} style={cancelBtn}>
          Đóng
        </button>
      </div>
    </div>
  );
}
