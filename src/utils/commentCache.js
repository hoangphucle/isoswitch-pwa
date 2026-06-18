import { openDB } from "idb";

const DB_NAME = "isofind-comments";
const STORE = "commentsByMc";
const MAX_COMMENTS_PER_MC = 300;

function normalizeMc(mc) {
  return String(mc || "").toUpperCase().trim();
}

function getCommentTime(comment) {
  return new Date(comment?.created_at || 0).getTime() || 0;
}

function sortAndLimitComments(comments) {
  return [...(comments || [])]
    .sort((a, b) => getCommentTime(b) - getCommentTime(a))
    .slice(0, MAX_COMMENTS_PER_MC);
}

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    },
  });
}

export async function saveCommentsCache(deviceMc, comments) {
  const mc = normalizeMc(deviceMc);
  if (!mc) return null;

  const limitedComments = sortAndLimitComments(comments);
  const snapshot = {
    device_mc: mc,
    comments: limitedComments,
    updatedAt: Date.now(),
    newestCreatedAt: limitedComments[0]?.created_at || null,
    count: limitedComments.length,
  };

  const db = await getDb();
  await db.put(STORE, snapshot, mc);
  return snapshot;
}

export async function loadCommentsCache(deviceMc) {
  const mc = normalizeMc(deviceMc);
  if (!mc) return null;

  const db = await getDb();
  const snapshot = await db.get(STORE, mc);
  if (!snapshot?.comments) return null;

  return {
    ...snapshot,
    comments: sortAndLimitComments(snapshot.comments),
    updatedAt: snapshot.updatedAt || null,
  };
}

export async function mergeCommentCache(deviceMc, payload) {
  const row = payload?.new || payload?.old;
  const mc = normalizeMc(row?.device_mc || deviceMc);
  if (!mc) return null;

  const cached = await loadCommentsCache(mc);
  let comments = cached?.comments || [];

  if (payload?.eventType === "DELETE" && row?.id) {
    comments = comments.filter((comment) => comment.id !== row.id);
  } else if (payload?.new?.id) {
    const nextComment = payload.new;
    const exists = comments.some((comment) => comment.id === nextComment.id);
    comments = exists
      ? comments.map((comment) =>
          comment.id === nextComment.id ? nextComment : comment,
        )
      : [nextComment, ...comments];
  }

  return saveCommentsCache(mc, comments);
}
