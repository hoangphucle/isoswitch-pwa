import React, { useEffect, useState } from "react";
import { submitDeviceEdit } from "../../services/deviceActions";
import {
  editWrap,
  editToggleBtn,
  inputStyle,
  btnGreen,
} from "./styles";

const emptyFromDevice = (device) => ({
  kks: device?.kks || "",
  cap: Array.isArray(device?.caps) ? device.caps.join(", ") : device?.cap || "",
  mc: device?.mc || "",
  name_en: device?.name_en || "",
  name_vi: device?.name_vi || "",
  p: device?.p || "",
  detail_info: device?.detail_info || "",
});

export default function DeviceEditSection({
  device,
  user,
  onRequireLogin,
  onSuccess,
}) {
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState(() => emptyFromDevice(device));
  const [sendingEdit, setSendingEdit] = useState(false);

  useEffect(() => {
    setEditForm(emptyFromDevice(device));
  }, [device]);

  async function handleSubmit() {
    if (!user) {
      onRequireLogin();
      return;
    }

    if (!editForm.kks.trim()) {
      alert("Thiếu KKS");
      return;
    }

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
    });
    setSendingEdit(false);

    if (!result.ok) {
      alert(result.error || "Không gửi được");
      return;
    }

    onSuccess(
      device?.kks ? "✅ Đã gửi đề xuất cập nhật" : "✅ Đã gửi đề xuất thiết bị mới",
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
          setShowEdit(true);
        }}
        style={editToggleBtn}
      >
        {showEdit ? "✖ Đóng cập nhật" : "✏️ Cập nhật thiết bị"}
      </button>

      {showEdit && (
        <>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>
            📝 {device?.kks ? "Cập nhật thiết bị" : "Thêm thiết bị"}
          </div>

          {[
            ["kks", "KKS"],
            ["cap", "Mã cáp"],
            ["mc", "Máy cắt cấp nguồn"],
            ["name_en", "Tên tiếng Anh"],
            ["name_vi", "Tên tiếng Việt"],
            ["p", "Công suất"],
          ].map(([key, placeholder]) => (
            <input
              key={key}
              placeholder={placeholder}
              value={editForm[key]}
              onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })}
              style={inputStyle}
            />
          ))}

          <textarea
            placeholder="Thông số / liên động / bảo vệ"
            value={editForm.detail_info}
            onChange={(e) =>
              setEditForm({ ...editForm, detail_info: e.target.value })
            }
            style={{
              ...inputStyle,
              minHeight: "120px",
              resize: "vertical",
              fontFamily: "inherit",
            }}
          />

          <button
            type="button"
            onClick={handleSubmit}
            disabled={sendingEdit}
            style={{ ...btnGreen, marginBottom: "18px" }}
          >
            {sendingEdit ? "Đang gửi..." : "Gửi đề xuất"}
          </button>
        </>
      )}
    </div>
  );
}
