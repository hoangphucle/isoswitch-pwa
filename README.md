# IsoFind (isoswitch-pwa)

PWA tra cứu nguồn thiết bị và phụ tải CI — Công ty Nhiệt điện Duyên Hải.

## Chạy local

```bash
cp .env.example .env
# Điền biến môi trường

npm install
npm run dev          # Vite (API auth fallback Supabase trực tiếp ở dev)
npm run dev:vercel   # Có API /api/* giống production
```

## Biến môi trường

| Biến | Nơi | Mô tả |
|------|-----|--------|
| `VITE_SUPABASE_URL` | Client | URL Supabase |
| `VITE_SUPABASE_ANON_KEY` | Client | Anon key (chỉ đọc sau khi bật RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel API | Ghi DB qua server |
| `SESSION_SECRET` | Vercel API | Ký token đăng nhập |

## Deploy Vercel

1. Import project, build: `npm run build`, output: `dist`
2. Thêm env (Production + Preview)
3. Chạy SQL: `supabase/migrations/001_rls_and_comments.sql`
4. Redeploy

## Luồng tra cứu (giữ nguyên)

- **Thiết bị**: Supabase + cache IndexedDB offline
- **CI**: `public/ci_data.json` — mã tủ → list; KKS/cáp → chi tiết
- **Ghi chú**: theo `device_mc` + `device_kks` (cột mới, nullable)
- **Thêm thiết bị**: chỉ user `role = admin`

## API server (`/api`)

- `POST /api/auth/login`
- `POST /api/auth/change-password`
- `POST /api/devices`
- `POST /api/comments`
- `POST /api/edits`

## Scripts

```bash
npm test    # logic tra cứu
npm run lint
npm run build
```

## Backup dữ liệu cũ

`backup/devices.json` — snapshot JSON legacy (không dùng runtime).
