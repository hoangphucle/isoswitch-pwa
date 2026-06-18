import { openDB } from "idb";

const DB_NAME = "isofind-devices";
const STORE = "cache";
const SNAPSHOT_KEY = "devices";

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    },
  });
}

export async function saveDevicesCache(devices) {
  const db = await getDb();
  await db.put(STORE, { devices, updatedAt: Date.now() }, SNAPSHOT_KEY);
}

export async function loadDevicesCache() {
  const snapshot = await loadDevicesCacheSnapshot();
  return snapshot?.devices ?? null;
}

export async function loadDevicesCacheSnapshot() {
  const db = await getDb();
  const row = await db.get(STORE, SNAPSHOT_KEY);
  if (!row?.devices) return null;
  return {
    devices: row.devices,
    updatedAt: row.updatedAt || null,
  };
}
