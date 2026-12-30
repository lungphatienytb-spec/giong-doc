# Bản sửa kích hoạt key – Giọng đọc live V2

## File trong gói
- `server.js`: API key, kiểm tra chữ ký, kích hoạt và lưu dữ liệu.
- `index.html`: trang khách nhập key.
- `admin.html`: trang ADMIN riêng.
- `render.yaml`: khai báo DATA_DIR và Persistent Disk.
- `README-KEY-FIX.txt`: hướng dẫn triển khai.

## Triển khai
1. Trong thư mục gốc GitHub, thay `server.js` và `index.html` bằng hai file cùng tên trong ZIP.
2. Thêm `admin.html` vào thư mục gốc.
3. Thay `render.yaml` bằng bản trong ZIP.
4. Commit và đợi Render deploy.
5. Vào Render > service > Disks, xác nhận disk được mount tại `/var/data`. Nếu Blueprint không tự tạo, tạo disk 1 GB với đúng mount path.
6. Trong Environment, xác nhận `DATA_DIR=/var/data`. Giữ nguyên `ADMIN_PASS` hiện tại.
7. Mở `/admin`, tạo key MỚI để thử; sao chép nguyên key và gửi khách.
8. Khách mở `/`, dán key và bấm Kích hoạt thiết bị.

## Các điểm đã sửa
- `/admin` trả trang quản trị riêng; `/` giữ trang khách.
- DB key lưu ở `DATA_DIR`, có Persistent Disk cấu hình tại `/var/data`.
- Thời hạn trong key và thời hạn DB dùng chung một timestamp.
- Key khách dán được chuẩn hóa khoảng trắng.
- Server kiểm tra định dạng, chữ ký, hạn dùng, trạng thái khóa và thiết bị.
- ADMIN có tạo key, copy key, copy tin nhắn gửi khách, xem trạng thái, khóa/mở khóa, reset thiết bị và gia hạn.
- Trang khách báo lỗi cụ thể và có trạng thái đang kích hoạt.

## Lưu ý về key cũ
Nếu trước đây chưa có Persistent Disk và Render đã khởi động lại, bản ghi key cũ có thể đã mất. Không thể khôi phục bản ghi đã mất chỉ từ chuỗi key. Sau khi triển khai bản này, hãy tạo key mới để kiểm tra.
