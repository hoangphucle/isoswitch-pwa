const activeChannels = new Map();
const CLOSE_DELAY_MS = 0;

function channelKey(deviceMc) {
  return String(deviceMc || "").toUpperCase().trim();
}

function closeWhenUnused(key, entry) {
  if (entry.closeTimer) return;
  entry.closeTimer = setTimeout(() => {
    entry.closeTimer = null;
    if (entry.listeners.size > 0 || activeChannels.get(key) !== entry) return;
    activeChannels.delete(key);
    Promise.resolve(entry.supabase.removeChannel(entry.channel)).catch((error) => {
      console.error("[comments realtime cleanup]", error?.message || error);
    });
  }, CLOSE_DELAY_MS);
}

export function subscribeToDeviceComments({
  supabase,
  channelName,
  deviceMc,
  onPayload,
  onStatus,
  onError,
}) {
  const key = channelKey(deviceMc);
  if (!key) return () => {};

  let entry = activeChannels.get(key);
  if (entry?.closeTimer) {
    clearTimeout(entry.closeTimer);
    entry.closeTimer = null;
  }

  if (!entry) {
    const channel = supabase.channel(channelName || `comments-${key}`);
    entry = {
      channel,
      supabase,
      listeners: new Set(),
      closeTimer: null,
    };
    activeChannels.set(key, entry);
    try {
      // The shared channel has exactly one callback, registered before subscribe.
      channel.on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "device_comments",
          filter: `device_mc=eq.${key}`,
        },
        (payload) => {
          for (const listener of [...entry.listeners]) {
            try {
              listener.onPayload(payload);
            } catch (error) {
              listener.onError?.(error);
            }
          }
        },
      );
      channel.subscribe((status, error) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          for (const listener of [...entry.listeners]) listener.onStatus?.(status, error);
        }
      });
    } catch (error) {
      activeChannels.delete(key);
      void Promise.resolve(supabase.removeChannel(channel)).catch(() => {});
      onError?.(error);
      return () => {};
    }
  }

  const listener = { onPayload, onStatus, onError };
  entry.listeners.add(listener);
  return () => {
    if (!entry.listeners.delete(listener)) return;
    if (entry.listeners.size === 0) closeWhenUnused(key, entry);
  };
}

// Kept as a small compatibility wrapper for existing callers/tests.
export function createDeviceCommentsSubscription(options) {
  let failed = null;
  const cleanup = subscribeToDeviceComments({
    ...options,
    onError: (error) => {
      failed = error;
      options.onError?.(error);
    },
  });
  if (failed) throw failed;
  return cleanup;
}

export function resetCommentRealtimeForTests() {
  for (const [key, entry] of activeChannels) {
    if (entry.closeTimer) clearTimeout(entry.closeTimer);
    void entry.supabase.removeChannel(entry.channel);
    activeChannels.delete(key);
  }
}
