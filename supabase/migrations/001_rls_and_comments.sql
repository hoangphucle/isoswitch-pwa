-- Chạy trong Supabase SQL Editor (Production)
-- 1) Thêm cột ghi chú theo KKS (nullable — ghi chú cũ vẫn hiện theo MC)
ALTER TABLE device_comments
  ADD COLUMN IF NOT EXISTS device_kks text;

CREATE INDEX IF NOT EXISTS idx_device_comments_mc_kks
  ON device_comments (device_mc, device_kks);

-- 2) RLS — đọc công khai thiết bị; ghi qua service role (API Vercel)
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_edits ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS devices_select_anon ON devices;
CREATE POLICY devices_select_anon ON devices
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS device_comments_select_anon ON device_comments;
CREATE POLICY device_comments_select_anon ON device_comments
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS device_edits_select_anon ON device_edits;
CREATE POLICY device_edits_select_anon ON device_edits
  FOR SELECT TO anon, authenticated
  USING (true);

-- KHÔNG chặn users/devices ở đây — app dùng Supabase client trực tiếp.
-- Nếu cần RLS chặt hơn, xem 002_fix_rls_for_client.sql và bật API server sau.
