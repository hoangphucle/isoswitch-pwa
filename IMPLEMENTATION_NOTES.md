# IsoFind normalized lookup – first implementation pass

This pass is intentionally additive. It does not replace or delete the existing `devices`, `device_comments`, `device_edits`, `users`, or CI data.

## Added
- `src/utils/sourceGraph.js`: graph helpers for exact KKS lookup, CAP connected-chain lookup, MC downstream branches, and cabinet upstream/downstream tracing.
- `src/utils/sourceGraph.test.mjs`: tests for KKS, CAP, MC, and cabinet branch traversal.
- `supabase/migrations/004_isofind_normalized_catalog.sql`: additive `isofind_equipment` and `isofind_cables` tables, constraints, indexes, and read-only catalog policies.
- `data_import/isofind_equipment.csv`: normalized equipment import template/data.
- `data_import/isofind_cables.csv`: all cable relationship rows, preserving CAP/MC/KKS repeats.

## Important rollout sequence
1. Review the migration SQL before running it in Production.
2. Apply the migration; legacy tables remain intact.
3. Import `isofind_equipment.csv` into `public.isofind_equipment` and `isofind_cables.csv` into `public.isofind_cables` using Supabase Table Editor import. For `isofind_cables`, map `SOURCE_ROW` to `source_row`, `SOURCE_MC` to `source_mc`, and `DESTINATION_KKS` to `destination_kks`; omit `MC` and `KKS` duplicate columns and omit generated `id`/`created_at`.
4. Verify row counts: equipment 2,251; cables 6,328.
5. Only then connect the app hook/search UI to the new tables. Keep the old data path as fallback until Production validation is complete.

## Application integration
- `useNormalizedCatalog` loads both normalized tables with `.range()` pages of 500 rows, caches snapshots in a separate IndexedDB database, retries after reconnect, and falls back to the cached dataset offline.
- Exact KKS/CAP/MC searches use the normalized catalog and source graph; partial searches retain the legacy `devices` fallback.
- KKS results include incoming cables, source cables, and reachable downstream branches. CAP, MC, and cabinet chains preserve branches and protect against cycles/deep graphs.
- Legacy `devices`, comments, edits, auth, realtime, offline device cache, CI lookup, and PWA update behavior remain on their existing code paths. No Production SQL or deploy was run by this change.
