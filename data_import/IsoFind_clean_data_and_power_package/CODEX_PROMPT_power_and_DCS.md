# PROMPT CODEX — cập nhật catalog IsoFind: loại DCS CABINET và bổ sung công suất P

Giữ nguyên nền tảng, giao diện, đăng nhập, phân quyền, edit/approval, comments/realtime, offline cache, PWA, CI và search flow hiện tại. Không rebuild app từ đầu. Không deploy và không thay đổi Production data/schema tự động.

## File dữ liệu chuẩn bị sẵn
- `isofind_equipment_clean_import.csv`: danh sách thiết bị đã lọc `name_en` bằng chính xác `DCS CABINET` (case/space-insensitive), giữ schema import thiết bị hiện tại.
- `isofind_cables_clean_import.csv`: danh sách cáp đã lọc các dòng `name_en` bằng chính xác `DCS CABINET`, giữ mọi dòng còn lại; không deduplicate CAP/source/destination.
- `isofind_equipment_clean_with_power.csv`: thiết bị đã lọc + cột `p` để kiểm tra/import nếu bảng có cột này.
- `isofind_power_update_kks_p.csv`: update mapping chỉ gồm `kks,p`, 785 thiết bị có công suất match tự động.
- `isofind_power_update_audit.csv`: mapping có thêm phương pháp match để audit.
- `isofind_power_ambiguous.csv`: 12 thiết bị có nhiều giá trị P, không tự gán.
- `isofind_power_unmatched.csv`: thiết bị chưa tìm được công suất đáng tin cậy; để trống.
- `isofind_data_reconciliation_report.xlsx`: báo cáo tổng hợp, matched, ambiguous, unmatched và danh sách dòng DCS đã loại.

## Yêu cầu data
1. Dùng `kks` làm identity của equipment.
2. `p` phải được lưu/đọc dưới dạng TEXT/string, không parse float, không tự đổi dấu thập phân hoặc đơn vị. Ví dụ giữ nguyên `8.1kW`, `250kVA`, `0.23 kW`.
3. Match công suất theo thứ tự:
   - Ưu tiên CAP từ `final_merged.xlsx` → tìm CAP trong cables → lấy `destination_kks` làm thiết bị đích.
   - Nếu không match được CAP, dùng KKS chính xác khi giá trị P duy nhất.
   - Nếu một KKS có nhiều P khác nhau, không tự chọn; giữ p NULL/blank và đưa vào danh sách review.
4. Giá trị `CHƯA CẬP NHẬT`, rỗng, `-`, `N/A` phải coi là chưa có P, không ghi thành công suất thật.
5. `DCS CABINET` lọc theo tên chính xác sau trim/uppercase; không tự loại các tên khác như `DCS CABINET RIO14-1E` nếu không được yêu cầu.
6. Không loại các cable row chỉ vì CAP, source MC hoặc destination KKS lặp. Không thay đổi topology/graph.
7. Cập nhật data pipeline/API/Supabase select + normalize để field `p` đi tới ResultCard.
8. Trong ResultCard, ô **CÔNG SUẤT** hiển thị `p` nguyên dạng; nếu null/rỗng/placeholder thì hiển thị **Chưa cập nhật**.
9. Giữ nguyên CI lookup hoàn toàn.
10. Cache/offline dataset phải chứa p; tăng version dataset/cache key để client nhận dữ liệu mới và tránh cache cũ.

## Supabase/schema
- Trước tiên kiểm tra schema/table thực tế và đường đọc data hiện tại trong repo; không đoán tên bảng.
- Nếu bảng equipment chưa có cột `p`, tạo migration an toàn `ADD COLUMN IF NOT EXISTS p text` trên đúng bảng equipment đã xác minh.
- Không chạy migration, không xóa/replace Production rows, không import toàn bộ dataset lên Production khi chưa có hướng dẫn/approval.
- Chuẩn bị migration SQL và hướng dẫn thao tác thủ công; kiểm tra RLS/API select/insert/update có cần bổ sung p hay không.
- Với import/update: dùng upsert theo KKS hoặc update join theo KKS; không insert duplicate equipment. Cables giữ toàn bộ row hợp lệ, không deduplicate.
- Nếu có cách staging/import preview trong app hiện tại, giữ quy trình preview/backup; không tạo nút Import Excel mới.

## Kiểm tra bắt buộc
- Test ResultCard: P có giá trị, P rỗng, P là `CHƯA CẬP NHẬT`.
- Test CAP → destination KKS; KKS fallback; conflict không tự gán.
- Test không mất row cable ngoài exact DCS CABINET.
- Test offline cache/dataset version.
- Chạy test, lint, build.
- Báo rõ file nào sửa, migration SQL cần chạy (nếu có), số record update/skip/conflict.
- Không deploy.
