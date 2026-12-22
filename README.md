# Ping Pong

Trò chơi bóng bàn tối giản (Minimalist Light) chế độ sinh tồn vô tận với **Slide Bot "tường sống"** không bao giờ đỡ hụt, xây dựng bằng HTML5 Canvas, Web Audio API tự tổng hợp âm thanh và JavaScript ES Modules thuần.

## Điều khiển

- `ArrowLeft` / `ArrowRight` hoặc di chuyển chuột: Điều khiển thanh đỡ dưới
- Cảm ứng trên điện thoại: Kéo trực tiếp trên khung game để di chuyển thanh đỡ; chạm ngắn để bắt đầu / giao bóng / tiếp tục / chơi lại
- `Space` / `Enter` / Click chuột: Bắt đầu chơi, giao bóng, tiếp tục hoặc chơi lại
- `P` / `Esc` (hoặc nút `Pause` / `Resume`): Tạm dừng / Tiếp tục trò chơi
- `M` (hoặc nút `Sound` / `Muted`): Bật / tắt âm thanh Web Audio
- `F` (hoặc nút `Full` / `Exit`): Bật / tắt toàn màn hình (trên trình duyệt hỗ trợ Fullscreen API)
- `R` (hoặc nút `Replay`): Chơi lại từ đầu

## Lối chơi

- Điểm số tính bằng **thời gian sinh tồn (`Time`)** theo định dạng `mm:ss`, tự động dừng khi `Pause` hoặc chuyển tab và kết thúc khi bạn đỡ hụt.
- Slide Bot phía trên luôn bám bóng 100% và đỡ lại ổn định.
- Đỡ bóng ở giữa thanh để trả thẳng; chạm gần mép trái/phải để bẻ góc lên tới `±60°` với tổng tốc độ bóng giữ nguyên cố định.
- Kỷ lục thời gian `Best` được lưu tự động bằng `localStorage` (`ping_pong_best_time_ms_v1`).

## Chạy cục bộ

Do dự án dùng ES Modules (`type="module"`), khi chạy trên máy cá nhân hãy mở qua HTTP server (ví dụ VS Code Live Server hoặc `python -m http.server 8000`), không mở trực tiếp file `index.html` bằng `file://`.

## Chơi thử

https://buithanhthien.github.io/ping-pong/
