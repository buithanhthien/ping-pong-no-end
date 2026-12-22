# Ping Pong

Trò chơi bóng bàn tối giản (Minimalist) chế độ sinh tồn vô tận với **Slide Bot "tường sống"** không bao giờ đỡ hụt, xây dựng bằng HTML5 Canvas, Web Audio API tự tổng hợp âm thanh và JavaScript ES Modules thuần.

## Điều khiển

- `ArrowLeft` / `ArrowRight`, chuột hoặc kéo cảm ứng: Điều khiển thanh đỡ dưới
- `Space` / `Enter` / chạm ngắn: Bắt đầu chơi, giao bóng hoặc chơi lại
- `M` (hoặc nút `Sound` / `Muted`): Bật / tắt âm thanh Web Audio
- `F` (hoặc nút `Full` / `Exit`): Bật / tắt toàn màn hình (trên trình duyệt hỗ trợ Fullscreen API)
- `R`: Chơi lại từ đầu (hoặc bấm `PLAY AGAIN` khi kết thúc lượt)

## Lối chơi

- Giao diện tối giản tập trung cao độ: không có chế độ tạm dừng và không có chữ hướng dẫn trong khung chơi.
- Đồng hồ lớn mờ giữa sân đếm thời gian sinh tồn (`mm:ss`); góc trên phải chỉ hiển thị kỷ lục thời gian cao nhất.
- Slide Bot phía trên luôn bám bóng 100% và đỡ lại ổn định.
- Kỷ lục thời gian được lưu tự động bằng `localStorage` (`ping_pong_best_time_ms_v1`).

## Chạy cục bộ

Do dự án dùng ES Modules (`type="module"`), khi chạy trên máy cá nhân hãy mở qua HTTP server (ví dụ VS Code Live Server hoặc `python -m http.server 8000`), không mở trực tiếp file `index.html` bằng `file://`.

## Chơi thử

https://buithanhthien.github.io/ping-pong-no-end/
