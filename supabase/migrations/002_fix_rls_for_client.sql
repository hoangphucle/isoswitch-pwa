-- Chạy nếu đã chạy 001 và app không login / không ghi được
-- Khôi phục quyền anon như app client hiện tại (Supabase trực tiếp)

DROP POLICY IF EXISTS users_deny_anon ON users;

DROP POLICY IF EXISTS users_select_login ON users;
CREATE POLICY users_select_login ON users
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS devices_insert_anon ON devices;
CREATE POLICY devices_insert_anon ON devices
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS device_comments_insert_anon ON device_comments;
CREATE POLICY device_comments_insert_anon ON device_comments
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS device_edits_insert_anon ON device_edits;
CREATE POLICY device_edits_insert_anon ON device_edits
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);
