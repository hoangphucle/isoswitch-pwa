import { openDB } from "idb";

const DB_NAME = "isofind-catalog";
const DB_VERSION = 1;
const STORE = "datasets";

async function getDb() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    },
  });
}

export async function saveCatalogSnapshot(snapshot) {
  const db = await getDb();
  await db.put(STORE, { ...snapshot, cachedAt: Date.now() }, "normalized");
}

export async function loadCatalogSnapshot() {
  const db = await getDb();
  return (await db.get(STORE, "normalized")) || null;
}

export function hasCatalogData(snapshot) {
  return Boolean(snapshot && (snapshot.equipment?.length || snapshot.cables?.length));
}

export function selectCatalogSnapshot(remoteSnapshot, cachedSnapshot) {
  return hasCatalogData(remoteSnapshot) ? { snapshot: remoteSnapshot, fromCache: false } :
    hasCatalogData(cachedSnapshot) ? { snapshot: cachedSnapshot, fromCache: true } :
      { snapshot: null, fromCache: false };
}
