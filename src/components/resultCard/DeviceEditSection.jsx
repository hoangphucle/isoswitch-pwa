import React, { useEffect, useState } from "react";
import { submitDeviceEdit } from "../../services/deviceActions";
import { editWrap, editToggleBtn, inputStyle, btnGreen } from "./styles";

const fieldsFromDevice = (device) => ({
  kks: device?.kks || "",
  cap: Array.isArray(device?.caps) ? device.caps.join(", ") : device?.cap || "",
  mc: device?.mc || "",
  name_en: device?.name_en || "",
  name_vi: device?.name_vi || "",
  p: device?.p || device?.power || "",
  detail_info: device?.detail_info || "",
});

export default function DeviceEditSection({ device, user, onRequireLogin, onSuccess }) {
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState(() => fieldsFromDevice(device));
  const [sendingEdit, setSendingEdit] = useState(false);

  useEffect(() => {
    setEditForm(fieldsFromDevice(device));
  }, [device]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!user) {
      onRequireLogin();
      return;
    }
    if (!editForm.kks.trim()) {
      alert("Thiếu KKS");
      return;
    }

    const protectionSnapshot = { text: editForm.detail_info };
    setSendingEdit(true);
    const result = await submitDeviceEdit({
      device_mc: editForm.mc,
      mc: editForm.mc,
      kks: editForm.kks,
      cap: editForm.cap,
      name_en: editForm.name_en,
      name_vi: editForm.name_vi,
      p: editForm.p,
      detail_info: editForm.detail_info,
      before_snapshot: {
        ...fieldsFromDevice(device),
        protection_parameters: { text: fieldsFromDevice(device).detail_info },
      },
      after_snapshot: { ...editForm, protection_parameters: protectionSnapshot },
      protection_parameters: protectionSnapshot,
    });
    setSendingEdit(false);

    if (!result.ok) {
      alert(result.error || "Không gửi được đề xuất");
      return;
    }

    onSuccess(
      device?.kks
        ? "✅ Đã gửi đề xuất cập nhật, chờ admin duyệt"
        : "✅ Đã gửi đề xuất thiết bị mới",
    );
    setShowEdit(false);
  }

  return (
    <div style={editWrap}>
      <button
        type="button"
        onClick={() => {
          if (showEdit) {
            setShowEdit(false);
            return;
          }
          if (!user) {
            onRequireLogin();
            return;
          }
          setEditForm(fieldsFromDevice(device));
          setShowEdit(true);
        }}
        style={editToggleBtn}
      >
        {showEdit ? "✖ Đóng chỉnh sửa" : "✏️ Chỉnh sửa thiết bị"}
      </button>

      {showEdit && (
        <form onSubmit={handleSubmit}>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>
            📝 Chỉnh sửa toàn bộ thông tin thiết bị
          </div>

          {[
            ["kks", "Mã KKS"],
            ["cap", "Mã CAP / các cáp liên quan"],
            ["mc", "Mã máy cắt"],
            ["name_en", "Tên thiết bị tiếng Anh"],
            ["name_vi", "Tên thiết bị tiếng Việt"],
            ["p", "Công suất P"],
          ].map(([key, placeholder]) => (
            <input
              key={key}
              placeholder={placeholder}
              value={editForm[key]}
              onChange={(event) => setEditForm({ ...editForm, [key]: event.target.value })}
              style={inputStyle}
            />
          ))}

          <div style={{ marginTop: 18, fontWeight: 700 }}>Thông số liên động, bảo vệ</div>
          <textarea
            placeholder="Nhập thông số liên động, bảo vệ…"
            value={editForm.detail_info}
            onChange={(event) => setEditForm({ ...editForm, detail_info: event.target.value })}
            style={{ ...inputStyle, minHeight: 160, resize: "vertical", fontFamily: "inherit" }}
          />

          <button type="submit" disabled={sendingEdit} style={{ ...btnGreen, marginTop: 14, marginBottom: 18 }}>
            {sendingEdit ? "Đang gửi…" : "Xác nhận gửi"}
          </button>
          <div style={{ color: "#64748b", fontSize: 13 }}>
            Đề xuất sẽ ở trạng thái chờ duyệt. Dữ liệu chính thức không thay đổi ngay.
          </div>
        </form>
      )}
    </div>
  );
}
