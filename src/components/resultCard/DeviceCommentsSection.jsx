import { useCallback, useEffect, useRef, useState } from "react";
import supabase from "../../lib/supabase";
import { insertComment } from "../../services/deviceActions";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import {
  loadCommentsCache,
  mergeCommentCache,
  saveCommentsCache,
} from "../../utils/commentCache";
import { commentBubble, textareaStyle, btnBlue } from "./styles";
import { matchesDeviceComment } from "../../utils/commentIdentity";
import { createDeviceCommentsSubscription } from "../../utils/commentRealtime";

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
  const channelSequenceRef = useRef(0);

  const deviceMc = String(device?.mc || "").trim();
  const deviceKks = String(device?.kks || "").trim();

  const applyCachedComments = useCallback((snapshot) => {
    const cachedComments = snapshot?.comments || [];
    setComments(cachedComments.filter((c) =>
      matchesDeviceComment(c, { mc: deviceMc, kks: deviceKks }),
    ));
    setCommentsFromCache(true);
    setCommentsLastSyncedAt(snapshot?.updatedAt || null);
  }, [deviceKks, deviceMc]);

  const loadComments = useCallback(async () => {
    if (!deviceMc) return;

    if (!navigator.onLine) {
      try {
        applyCachedComments(await loadCommentsCache(deviceMc));
      } catch (error) {
        console.error("[comments cache]", error.message || error);
      }
      return;
    }

    try {
      const { data, error } = await supabase
        .from("device_comments")
        .select("*")
        .eq("device_mc", deviceMc)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const snapshot = await saveCommentsCache(deviceMc, data || []);
      setComments((data || []).filter((c) =>
        matchesDeviceComment(c, { mc: deviceMc, kks: deviceKks }),
      ));
      setCommentsFromCache(false);
      setCommentsLastSyncedAt(snapshot?.updatedAt || Date.now());
    } catch (error) {
      console.error("[comments]", error.message || error);
      try {
        applyCachedComments(await loadCommentsCache(deviceMc));
      } catch (cacheError) {
        console.error("[comments cache]", cacheError.message || cacheError);
      }
    }
  }, [applyCachedComments, deviceKks, deviceMc]);

  useEffect(() => {
    if (!deviceMc) {
      setComments([]);
      setCommentsFromCache(false);
      setCommentsLastSyncedAt(null);
      return undefined;
    }

    void loadComments();
    return undefined;
  }, [deviceMc, loadComments]);

  useEffect(() => {
    // Keep the list query/cache available for every card, but only open a
    // Realtime channel while this card's comments are actually expanded.
    // This prevents a search with many ResultCards from creating hundreds of
    // subscriptions.
    if (!deviceMc || !showComments) return undefined;

    let active = true;
    const channelName = `comments-${deviceMc}-${deviceKks || "x"}-${++channelSequenceRef.current}`;
    try {
      const cleanupSubscription = createDeviceCommentsSubscription({
        supabase,
        channelName,
        deviceMc,
        onPayload: async (payload) => {
          if (!active) return;
          try {
            const row = payload.new || payload.old;
            await mergeCommentCache(deviceMc, payload);
            if (
              active &&
              row &&
              matchesDeviceComment(row, { mc: deviceMc, kks: deviceKks })
            ) {
              await loadComments();
            }
          } catch (error) {
            console.error("[comments realtime callback]", error.message || error);
          }
        },
        onStatus: (status, error) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error("[comments realtime]", error?.message || status);
        }
        },
      });

      return () => {
        active = false;
        void Promise.resolve(cleanupSubscription()).catch((error) => {
          console.error("[comments realtime cleanup]", error.message || error);
        });
      };
    } catch (error) {
      console.error("[comments realtime setup]", error.message || error);
    }

    return () => {
      active = false;
    };
  }, [deviceKks, deviceMc, loadComments, showComments]);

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
      device_kks: device.kks,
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
