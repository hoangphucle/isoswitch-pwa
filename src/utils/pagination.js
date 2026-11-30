export async function loadAllPages(fetchPage, pageSize = 500) {
  const rows = [];
  for (let start = 0; ; start += pageSize) {
    const page = await fetchPage(start, start + pageSize - 1);
    rows.push(...(page || []));
    if (!page || page.length < pageSize) return rows;
  }
}
