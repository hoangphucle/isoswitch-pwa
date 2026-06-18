import React, { useEffect, useState } from "react";
import supabase from "../../lib/supabase";
import { insertComment } from "../../services/deviceActions";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import {
  loadCommentsCache,
  mergeCommentCache,
  saveCommentsCache,
} from "../../utils/commentCache";
import { commentBubble, textareaStyle, btnBlue } from "./styles";

function matchesDevice(comment, device) {
  const mc = (device.mc || "").toUpperCase().trim();
  const kks = (device.kks || "").toUpperCase().trim();
  if ((comment.device_mc || "").toUpperCase().trim() !== mc) return false;
  if (!comment.device_kks) return true;
  return (comment.device_kks || "").toUpperCase().trim() === kks;
}

export default function DeviceCommentsSection({
  device,
  user,
  onRequireLogin,
}) {
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [commentsFromCache, setCommentsFromCache] = useState(false);
  const [commentsLastSyncedAt, setCommentsLastSyncedAt] = useState(null);
  const isOnline = useOnlineStatus();

  function applyCachedComments(snapshot) {
    const cachedComments = snapshot?.comments || [];
    setComments(cachedComments.filter((c) => matchesDevice(c, device)));
    setCommentsFromCache(true);
    setCommentsLastSyncedAt(snapshot?.updatedAt || null);
  }

  async function loadComments() {
    const mc = (device?.mc || "").trim();
    if (!mc) return;

    if (!navigator.onLine) {
      applyCachedComments(await loadCommentsCache(mc));
      return;
    }

    try {
      const { data, error } = await supabase
        .from("device_comments")
        .select("*")
        .eq("device_mc", mc)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const snapshot = await saveCommentsCache(mc, data || []);
      setComments((data || []).filter((c) => matchesDevice(c, device)));
      setCommentsFromCache(false);
      setCommentsLastSyncedAt(snapshot?.updatedAt || Date.now());
    } catch (error) {
      console.error("[comments]", error.message || error);
      applyCachedComments(await loadCommentsCache(mc));
    }
  }

  useEffect(() => {
    if (!device?.mc) {
      setComments([]);
      setCommentsFromCache(false);
      setCommentsLastSyncedAt(null);
      return;
    }

    loadComments();

    const channel = supabase
      .channel(`comments-${device.mc}-${device.kks || "x"}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "device_comments",
          filter: `device_mc=eq.${device.mc}`,
        },
        async (payload) => {
          const row = payload.new || payload.old;
          await mergeCommentCache(device.mc, payload);
          if (row && matchesDevice(row, device)) {
            await loadComments();
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [device?.mc, device?.kks]);

  async function handleAddComment() {
    if (!isOnline) {
      alert("Cần có mạng để lưu ghi chú");
      return;
    }

    if (!user) {
      onRequireLogin();
      return;
    }

    if (!note.trim()) return;

    setSaving(true);
    const text = note.trim();
    setNote("");

    const result = await insertComment({
      device_mc: device.mc,
      comment: text,
      author: user.username,
    });

    setSaving(false);

    if (!result.ok) {
      alert(result.error || "Không lưu được comment");
      return;
    }

    await loadComments();
  }

  return (
    <>
      <div
        onClick={() => setShowComments(!showComments)}
        style={{
          fontWeight: 700,
          fontSize: 16,
          marginBottom: 12,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "pointer",
        }}
      >
        <span>
          💬 Lịch sử ghi chú
          <span
            style={{
              marginLeft: 8,
              fontSize: 12,
              color: "#64748b",
              fontWeight: 500,
            }}
          >
            ({comments.length})
          </span>
        </span>
        <span style={{ color: "#64748b", fontSize: 14 }}>
          {showComments ? "▲" : "▼"}
        </span>
      </div>

      {comments.length === 0 && (
        <div style={{ opacity: 0.65, fontSize: 13, marginBottom: 12 }}>
          Chưa có ghi chú cho thiết bị này.
        </div>
      )}

      {commentsFromCache && (
        <div style={{ opacity: 0.75, fontSize: 12, marginBottom: 12 }}>
          Đang dùng ghi chú ngoại tuyến
          {commentsLastSyncedAt && (
            <>
              <br />
              Thời gian đồng bộ ghi chú cuối cùng:{" "}
              {new Date(commentsLastSyncedAt).toLocaleString("vi-VN", {
                hour12: false,
              })}
            </>
          )}
        </div>
      )}

      {showComments &&
        comments.map((c) => (
          <div key={c.id} style={commentBubble}>
            <div
              style={{ fontSize: 12, color: "#2563eb", fontWeight: 600 }}
            >
              👷 {c.author}
            </div>
            <div style={{ marginTop: 6 }}>{c.comment}</div>
            <div style={{ marginTop: 8, fontSize: 11, opacity: 0.5 }}>
              {new Date(c.created_at).toLocaleString("vi-VN", {
                hour12: false,
              })}
            </div>
          </div>
        ))}

      <textarea
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Thêm ghi chú vận hành..."
        style={textareaStyle}
      />

      <button
        type="button"
        onClick={handleAddComment}
        disabled={saving || !isOnline}
        style={btnBlue}
      >
        {saving
          ? "Đang lưu..."
          : isOnline
            ? "Lưu ghi chú"
            : "Cần có mạng để lưu ghi chú"}
      </button>
    </>
  );
}
