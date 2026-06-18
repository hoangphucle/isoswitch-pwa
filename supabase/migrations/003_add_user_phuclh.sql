-- Chỉ chạy trên project hzbqxdiayvepvbefrrev nếu muốn dùng tài khoản phuclh
INSERT INTO users (username, password, role, full_name)
VALUES ('phuclh', '123456', 'admin', 'Hphuc')
ON CONFLICT (username) DO NOTHING;
