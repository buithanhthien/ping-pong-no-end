# Brick Break

Trò chơi đập gạch cổ điển phong cách Retro Arcade tối, xây dựng bằng HTML5 Canvas, Web Audio API tự tổng hợp âm thanh và JavaScript ES Modules thuần.

## Điều khiển

- `ArrowLeft` / `ArrowRight` hoặc di chuyển chuột: Điều khiển thanh đỡ
- Cảm ứng trên điện thoại: Kéo trực tiếp trên khung game để di chuyển thanh đỡ; chạm ngắn để bắt đầu / thả bóng / tiếp tục / chơi lại
- `Space` / `Enter` / Click chuột: Bắt đầu chơi, phóng bóng, tiếp tục hoặc chơi lại
- `P` / `Esc` (hoặc nút `Pause` / `Resume`): Tạm dừng / Tiếp tục trò chơi
- `M` (hoặc nút `Sound` / `Muted`): Bật / tắt âm thanh Web Audio
- `F` (hoặc nút `Full` / `Exit`): Bật / tắt toàn màn hình (trên trình duyệt hỗ trợ Fullscreen API)
- `R` (hoặc nút `Replay`): Chơi lại từ đầu

## Âm thanh & Toàn màn hình

- Âm thanh SFX được tạo trực tiếp bằng Web Audio API sau tương tác đầu tiên (không dùng file âm thanh ngoài, không có nhạc nền tự động).
- Khung chơi tự động phóng to theo tỷ lệ `3:2` tràn kín màn hình trên cả máy tính và điện thoại. Trên trình duyệt không hỗ trợ Fullscreen API (như iOS Safari), nút `Full` được ẩn tự động trong khi game vẫn hiển thị tràn khung `100dvh`.

## Chạy cục bộ

Do dự án dùng ES Modules (`type="module"`), khi chạy trên máy cá nhân hãy mở qua HTTP server (ví dụ VS Code Live Server hoặc `python -m http.server 8000`), không mở trực tiếp file `index.html` bằng `file://`.

## Chơi thử

https://buithanhthien.github.io/brick-break/
