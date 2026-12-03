# Link prototype và ghi chú cho người điều phối

Phần này **không hiện trên trang**. Người thử không được giải thích gì thêm ngoài việc "dùng thử như ghi chú bình thường".

## Link

| Môi trường | Link | AI và micro |
|---|---|---|
| Artifact trên claude.ai (riêng tư, cần chia sẻ cho người thử) | https://claude.ai/artifact/7WtWZZZ3oGVNKkcqauysA2 | Thật, chạy dưới tài khoản claude.ai của người xem. Lần gọi AI đầu tiên claude.ai hỏi đồng ý. `dictation` chỉ có trên Chromium và app Claude desktop, và không có cho người ngoài tổ chức |
| Cục bộ (`.claude/launch.json`, cổng 8019) | http://localhost:8019/app.html | Không có AI, dùng kết quả mẫu. Micro chạy bản demo |
| GitHub Pages | _TODO: điền link sau khi bật Pages_ | Không có AI, dùng kết quả mẫu |

Chọn phương án bằng phần sau dấu `#`: `…#a`, `…#b`, `…#c`. Thêm `-log` (ví dụ `#b-log`) để bật nhật ký thao tác bên ngoài khung máy. Chuỗi `?opt=` chỉ dùng được khi chạy cục bộ.

Thứ tự xoay vòng: Tester 1 A→B→C · Tester 2 B→C→A · Tester 3 C→A→B.

Khi AI không gọi được, trang hiện dòng nhỏ "Đang dùng kết quả mẫu". Kết quả mẫu giống bảng ở mục 3.3 của `prototype/PLAN.md`.

## Phương án A: duyệt trong ghi chú

- **Kỳ vọng:** sau khi tua 21:00 và mở tổng kết, người thử đi qua từng ghi chú, bấm dòng tô vàng, tự chọn giờ nhắc, tạo việc.
- **Quan sát:** có thấy vệt vàng là việc không; có tự chọn nhắc không hay bỏ trống; phản ứng với khung "Đã có việc tương tự" ở ghi chú "Ghi nhanh"; có thử bấm giữ dòng "mời mentor" không tô.
- **Không giải thích:** vệt vàng nghĩa là gì; bấm giữ để tạo việc.

## Phương án B: duyệt bằng thẻ

- **Kỳ vọng:** quẹt phải để nhận, trái để để sau; nhận việc "Gửi prototype" thì bị hỏi giờ họp.
- **Quan sát:** quẹt hay bấm nút; có thấy dòng giới hạn "AI có thể bỏ sót"; có dùng Hoàn tác; có quay lại mục "Để sau"; có tự thêm việc "mời mentor".
- **Không giải thích:** hướng quẹt.

## Phương án C: AI tự thêm và nhắc

- **Kỳ vọng:** mở app là có việc sẵn, kèm thông báo đỏ "Chưa rõ hạn" cho việc gửi prototype.
- **Quan sát:** người thử có tin việc AI tự thêm không; có kiểm tra lại không; xử lý thông báo đỏ thế nào ("Để sau" hay "Chọn hạn"); có thử tắt công tắc AI; có dùng "Hoàn tác các việc AI vừa thêm".
- **Không giải thích:** công tắc "AI tự động"; nhãn "AI".

## Luồng kiểm tra nhanh

- **B:** tua 21:00 → Xem → quẹt hết thẻ (có Sửa, Để sau, Hoàn tác) → chọn hạn cho việc gửi prototype → tua Thứ Sáu 15:00 → Xong trên thông báo → việc nằm trong "Đã xong", dòng ghi chú bị gạch.
- **A:** tua 21:00 → duyệt 4 ghi chú → chọn giờ nhắc → tua Thứ Sáu 15:00 → Xong.
- **C:** mở app → xử lý thông báo đỏ → tắt rồi bật AI → hoàn tác một việc → tua Thứ Sáu 15:00 → Xong.
- **Cả ba:** thêm việc "mời mentor" qua "+ Thêm việc"; tìm "wifi" (chỉ khớp tiêu đề) và "đào tạo"; "Bắt đầu lại" đưa mọi thứ về ban đầu.
