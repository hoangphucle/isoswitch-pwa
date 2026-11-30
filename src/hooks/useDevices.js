import { useCallback, useEffect, useState } from "react";
import supabase from "../lib/supabase";
import { normalizeDevice } from "../utils/normalize";
import {
  loadDevicesCacheSnapshot,
  saveDevicesCache,
} from "../utils/deviceCache";
import { loadAllPages } from "../utils/pagination";

const DEVICES_PAGE_SIZE = 500;
const STALE_CACHE_WARNING_MS = 24 * 60 * 60 * 1000;
const OLD_CACHE_WARNING_MS = 7 * 24 * 60 * 60 * 1000;
const RECONNECT_RETRY_DELAYS = [0, 2000, 5000];

function getDeviceKey(device) {
  const naturalKey = `${device.mc || ""}_${device.kks || ""}`;
  return naturalKey !== "_" ? naturalKey : device.id;
}

function sleep(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function useDevices() {
  const [devices, setDevices] = useState([]);
  const [devicesFromCache, setDevicesFromCache] = useState(false);
  const [devicesError, setDevicesError] = useState("");
  const [devicesLimitWarning, setDevicesLimitWarning] = useState(false);
  const [devicesLastSyncedAt, setDevicesLastSyncedAt] = useState(null);
  const [devicesSyncing, setDevicesSyncing] = useState(false);

  const applyDevices = useCallback(async (list, fromCache = false, syncedAt = null) => {
    const normalized = list.map(normalizeDevice);
    setDevices(normalized);
    setDevicesFromCache(fromCache);
    setDevicesLastSyncedAt(syncedAt);
    if (!fromCache) {
      await saveDevicesCache(normalized);
    }
  }, []);

  const applyCachedDevices = useCallback(async () => {
    const cached = await loadDevicesCacheSnapshot();
    if (cached?.devices?.length) {
      await applyDevices(cached.devices, true, cached.updatedAt);
      return true;
    }
    return false;
  }, [applyDevices]);

  const loadDevices = useCallback(async () => {
    setDevicesSyncing(true);
    try {
      const data = await loadAllPages(async (start, end) => {
        const { data: page, error } = await supabase
          .from("devices")
          .select("*")
          .range(start, end);
        if (error) throw error;
        return page || [];
      }, DEVICES_PAGE_SIZE);
      setDevicesError("");
      setDevicesLimitWarning(false);
      await applyDevices(data, false, Date.now());
      return true;
    } catch (err) {
      console.error("[devices] Supabase:", err.message || err, err);
      setDevicesError(err.message || "Không tải được danh sách thiết bị");
      await applyCachedDevices();
      return false;
    } finally {
      setDevicesSyncing(false);
    }
  }, [applyCachedDevices, applyDevices]);

  const retryLoadDevices = useCallback(async () => {
    for (const delay of RECONNECT_RETRY_DELAYS) {
      if (delay) await sleep(delay);
      const ok = await loadDevices();
      if (ok) return true;
    }
    return false;
  }, [loadDevices]);

  const applyRealtimeChange = useCallback((payload) => {
    const row = payload.new || payload.old;
    if (!row) return;

    const nextDevice = payload.new ? normalizeDevice(payload.new) : null;
    const changedKey = getDeviceKey(normalizeDevice(row));

    setDevices((prev) => {
      let next = prev;

      if (payload.eventType === "INSERT" && nextDevice) {
        const exists = prev.some((device) => getDeviceKey(device) === changedKey);
        next = exists ? prev : [...prev, nextDevice];
      } else if (payload.eventType === "UPDATE" && nextDevice) {
        next = prev.map((device) =>
          getDeviceKey(device) === changedKey ? nextDevice : device,
        );
      } else if (payload.eventType === "DELETE") {
        next = prev.filter((device) => getDeviceKey(device) !== changedKey);
      }

      if (next !== prev) {
        setDevicesFromCache(false);
        setDevicesLastSyncedAt(Date.now());
        saveDevicesCache(next).catch((err) => console.error("[devices cache]", err));
      }

      return next;
    });
  }, []);

  useEffect(() => {
    loadDevices();

    const onOnline = () => retryLoadDevices();
    window.addEventListener("online", onOnline);

    const channel = supabase
      .channel("devices-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "devices" },
        applyRealtimeChange,
      )
      .subscribe();

    return () => {
      window.removeEventListener("online", onOnline);
      supabase.removeChannel(channel);
    };
  }, [applyRealtimeChange, loadDevices, retryLoadDevices]);

  const devicesCacheAgeMs = devicesLastSyncedAt
    ? Date.now() - devicesLastSyncedAt
    : null;
  const devicesCacheWarning = Boolean(
    devicesFromCache &&
      devicesCacheAgeMs !== null &&
      devicesCacheAgeMs > STALE_CACHE_WARNING_MS,
  );
  const devicesCacheOldWarning = Boolean(
    devicesFromCache &&
      devicesCacheAgeMs !== null &&
      devicesCacheAgeMs > OLD_CACHE_WARNING_MS,
  );

  return {
    devices,
    setDevices,
    loadDevices,
    devicesFromCache,
    devicesError,
    devicesLimitWarning,
    devicesLastSyncedAt,
    devicesCacheAgeMs,
    devicesCacheWarning,
    devicesCacheOldWarning,
    devicesSyncing,
  };
}
