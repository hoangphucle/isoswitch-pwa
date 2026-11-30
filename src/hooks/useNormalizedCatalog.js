import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import supabase from "../lib/supabase";
import { hasCatalogData, loadCatalogSnapshot, saveCatalogSnapshot, selectCatalogSnapshot } from "../utils/catalogCache";
import { buildSourceGraph } from "../utils/sourceGraph";
import { loadAllPages } from "../utils/pagination";

const PAGE_SIZE = 500;
const RETRY_DELAYS = [0, 2000, 5000];

const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

async function loadAll(table) {
  return loadAllPages(async (start, end) => {
    const { data, error } = await supabase.from(table).select("*").range(start, end);
    if (error) throw error;
    return data || [];
  }, PAGE_SIZE);
}

export function useNormalizedCatalog() {
  const [equipment, setEquipment] = useState([]);
  const [cables, setCables] = useState([]);
  const [fromCache, setFromCache] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [error, setError] = useState("");
  const [syncing, setSyncing] = useState(false);
  const syncPromiseRef = useRef(null);

  const applySnapshot = useCallback((snapshot, cached = false) => {
    setEquipment(snapshot?.equipment || []);
    setCables(snapshot?.cables || []);
    setFromCache(cached);
    setLastSyncedAt(snapshot?.syncedAt || snapshot?.cachedAt || null);
  }, []);

  const loadCatalog = useCallback(async () => {
    if (syncPromiseRef.current) return syncPromiseRef.current;

    const syncPromise = (async () => {
    setSyncing(true);
    try {
      const [nextEquipment, nextCables] = await Promise.all([
        loadAll("isofind_equipment"),
        loadAll("isofind_cables"),
      ]);
      const snapshot = {
        equipment: nextEquipment,
        cables: nextCables,
        syncedAt: Date.now(),
        counts: { equipment: nextEquipment.length, cables: nextCables.length },
      };
      applySnapshot(snapshot);
      await saveCatalogSnapshot(snapshot);
      setError("");
      return true;
    } catch (err) {
      console.error("[normalized catalog]", err);
      setError(err?.message || "Không tải được dữ liệu chuẩn hóa");
      try {
        const cached = await loadCatalogSnapshot();
        const selected = selectCatalogSnapshot(null, cached);
        if (selected.snapshot && hasCatalogData(selected.snapshot)) {
          applySnapshot(selected.snapshot, selected.fromCache);
        }
      } catch (cacheError) {
        console.error("[normalized catalog cache]", cacheError);
      }
      return false;
    } finally {
      setSyncing(false);
    }
    })();

    syncPromiseRef.current = syncPromise;
    try {
      return await syncPromise;
    } finally {
      if (syncPromiseRef.current === syncPromise) syncPromiseRef.current = null;
    }
  }, [applySnapshot]);

  const retryLoadCatalog = useCallback(async () => {
    for (const delay of RETRY_DELAYS) {
      if (delay) await sleep(delay);
      if (await loadCatalog()) return true;
    }
    return false;
  }, [loadCatalog]);

  useEffect(() => {
    let cancelled = false;
    loadCatalogSnapshot()
      .then((cached) => {
        if (!cancelled && cached && (cached.equipment?.length || cached.cables?.length)) {
          applySnapshot(cached, true);
        }
      })
      .catch((cacheError) => console.error("[normalized catalog cache]", cacheError));
    retryLoadCatalog();
    const onOnline = () => retryLoadCatalog();
    window.addEventListener("online", onOnline);
    return () => {
      cancelled = true;
      window.removeEventListener("online", onOnline);
    };
  }, [applySnapshot, retryLoadCatalog]);

  const graph = useMemo(() => buildSourceGraph(cables), [cables]);
  return {
    equipment,
    cables,
    graph,
    catalogCount: equipment.length + cables.length,
    equipmentCount: equipment.length,
    cablesCount: cables.length,
    fromCache,
    lastSyncedAt,
    error,
    syncing,
    retryLoadCatalog,
  };
}
