# Giọng đọc live V2 (first implementation)

## Chạy local
1. Cài Node.js 20.11 trở lên.
2. Chạy `npm install`.
3. Tạo các biến môi trường theo `.env.example` (không dùng lại các secret đã từng dán vào chat; hãy rotate chúng trước).
4. Chạy `npm start`.
5. Mở `http://localhost:3000`.
6. Mở trang ADMIN bằng `/admin` (hoặc `/?admin=1`), đăng nhập bằng `ADMIN_PASS`, tạo key MUSIC hoặc AI_MC.

## Deploy GitHub + Render
1. Tạo repository GitHub riêng tư và upload `package.json`, `server.js`, `index.html`, `render.yaml`, `README-DEPLOY.md`, `.env.example`.
2. Không upload `.env`, API key, mật khẩu hoặc thư mục `data/`.
3. Trên Render chọn New > Blueprint, kết nối repository và áp dụng `render.yaml`.
4. Điền `ADMIN_PASS`, `SIGN_API_KEY`, `AI_URL`, `AI_KEY`, `PUBLIC_BASE_URL` trong Environment.
5. Bật Persistent Disk tại `/opt/render/project/src/data` (hoặc chỉnh DATA path nếu đổi root directory). Nếu không có persistent disk, key và cấu hình JSON sẽ mất khi instance bị thay thế/redeploy.
6. Kiểm tra `/health`, sau đó vào `/admin` tạo key thử.

## Key tiers
- `MUSIC`: đọc cơ bản và phát nhạc theo luật quà.
- `AI_MC`: MUSIC + chức năng AI MC và tạo kịch bản.
- Một key chỉ gắn với một device ID; ADMIN có thể reset thủ công.

## Lưu ý hiện trạng
Đây là bản nền V2 đầu tiên, chưa phải bản production đã kiểm thử tải. Cần kiểm thử thực tế TikTok Live Connector, Edge TTS, audio streaming trên iOS, và nhà cung cấp AI trước khi bán rộng rãi. Link đọc dịch riêng, danh mục quà/GIF lấy từ API chính thức và đồng bộ playlist đa thiết bị vẫn cần triển khai tiếp; hiện chưa được coi là hoàn tất.
