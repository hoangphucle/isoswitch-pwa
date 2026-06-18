export function escapeHtml(text) {
  return text
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeRegExp(text) {
  return text.toString().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function highlightText(text, highlight = []) {
  if (!text) return text;

  let t = escapeHtml(text);

  highlight.forEach((h) => {
    if (!h) return;
    const regex = new RegExp(`(${escapeRegExp(h)})`, "gi");
    t = t.replace(
      regex,
      `<mark style="background:#ffd54a;padding:2px 5px;border-radius:6px;font-weight:600;color:#000;">$1</mark>`,
    );
  });

  return t;
}
