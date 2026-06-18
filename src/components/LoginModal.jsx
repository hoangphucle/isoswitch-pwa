import React, { useState } from "react";
import {
  modalOverlay,
  modalBox,
  modalInput,
  saveBtn,
  cancelBtn,
  errorBox,
} from "../styles/appStyles";

export default function LoginModal({ open, onClose, onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    const result = await onLogin(form.username.trim(), form.password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setForm({ username: "", password: "" });
    onClose();
  };

  return (
    <div style={modalOverlay}>
      <div style={modalBox}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
          🔐 Vui lòng đăng nhập
        </div>
        {error && <div style={errorBox}>⚠ {error}</div>}
        <input
          placeholder="Tài khoản"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          style={modalInput}
        />
        <input
          type="password"
          placeholder="Mật khẩu"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          style={modalInput}
        />
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          style={saveBtn}
        >
          {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
        <button type="button" onClick={onClose} style={cancelBtn}>
          Đóng
        </button>
      </div>
    </div>
  );
}
