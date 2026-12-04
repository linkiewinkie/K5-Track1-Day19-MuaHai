# Link prototype và ghi chú cho người điều phối

Phần này **không hiện trên trang**. Người thử không được giải thích gì thêm ngoài việc "dùng thử như ghi chú bình thường".

**Nhóm đã chốt:** test trên **Artifact claude.ai**, **có bật hướng dẫn trên màn hình**. Hướng dẫn là một phần của thiết kế (trụ cột Expectation), không phải người điều phối giải thích.

## Link

| Môi trường | Link | AI và micro |
|---|---|---|
| **Artifact trên claude.ai – dùng để test** (đã chia sẻ: ai có link đều mở được) | https://claude.ai/artifact/7WtWZZZ3oGVNKkcqauysA2 | Thật, chạy dưới tài khoản claude.ai của người xem. Lần gọi AI đầu tiên claude.ai hỏi đồng ý. `dictation` chỉ có trên Chromium và app Claude desktop, và không có cho người ngoài tổ chức |
| Cục bộ (`.claude/launch.json`, cổng 8019) | http://localhost:8019/app.html | Không có AI, dùng kết quả mẫu. Micro chạy bản demo |

Chọn phương án bằng phần sau dấu `#`: [https://claude.ai/artifact/7WtWZZZ3oGVNKkcqauysA2#a](https://claude.ai/artifact/7WtWZZZ3oGVNKkcqauysA2#a), `…#b`, `…#c`. Thêm `-log` (ví dụ `#b-log`) để bật nhật ký thao tác bên ngoài khung máy. Chuỗi `?opt=` chỉ dùng được khi chạy cục bộ.

Thứ tự xoay vòng (4 tester): P01 A→B→C · P02 B→C→A (Linh dẫn) · P03 C→A→B · P04 C→B→A (Thu dẫn).

Khi AI không gọi được, trang hiện dòng nhỏ "Đang dùng kết quả mẫu". Kết quả mẫu giống bảng ở mục 3.3 của `prototype/PLAN.md`.

**Chung cho cả 3 (bản hiện tại):** việc không có hạn trong ghi chú được gợi ý hạn 18:00 (hoặc 18:00 hôm sau nếu đã quá 16:00) và nhắc trước 2 tiếng, ghi "Hạn gợi ý". Danh sách món (ví dụ đi chợ) lưu thành một việc có checklist. Có nút camera (chữ nhận dạng ảnh là bản mẫu) và micro. Lần đầu vào mỗi phương án, **hướng dẫn trên màn hình tự mở**, tô sáng từng chỗ cần bấm (A 15 bước, B 12, C 10). Người thử bấm "Thoát" được bất cứ lúc nào.

**Quan sát chung cho cả 3:** người thử đọc hết hướng dẫn, làm theo từng bước, hay bấm "Thoát" sớm; sau khi thoát có tự làm tiếp được không; có làm khác điều hướng dẫn chỉ không.

## Phương án A: duyệt trong ghi chú

- **Kỳ vọng:** lưu ghi chú mới thì có thông báo "Ghi chú mới có việc"; tua 21:00 thì có tổng kết đi qua từng ghi chú. Người thử bấm dòng tô vàng, kiểm tra hạn và nhắc điền sẵn, bấm Tạo việc.
- **Quan sát:** có thấy vệt vàng là việc không; có sửa hạn/nhắc gợi ý không hay để nguyên; phản ứng với khung "Đã có việc tương tự" ở ghi chú "Ghi nhanh"; có chạm dòng "mời mentor" không tô để thêm lời nhắc không.
- **Không giải thích:** vệt vàng nghĩa là gì; chạm dòng không tô để thêm lời nhắc. Hướng dẫn trên màn hình có nói, người điều phối không nói thêm.

## Phương án B: duyệt bằng thẻ

- **Kỳ vọng:** lưu ghi chú mới hoặc tua 21:00 thì có thông báo; mở ra là chồng thẻ. Quẹt phải để nhận, trái để để sau; nhận việc "Gửi prototype" thì bị hỏi giờ họp.
- **Quan sát:** quẹt hay bấm nút; có thấy dòng giới hạn "AI có thể bỏ sót"; có dùng Hoàn tác; có quay lại mục "Để sau"; có tự thêm việc "mời mentor".
- **Không giải thích:** hướng quẹt. Hướng dẫn trên màn hình có nói, người điều phối không nói thêm.

## Phương án C: AI tự thêm và nhắc

- **Kỳ vọng:** mở app là có việc sẵn, kèm thông báo đỏ "Chưa rõ hạn" cho việc gửi prototype. Lưu ghi chú mới thì AI tự thêm việc ngay.
- **Quan sát:** người thử có tin việc AI tự thêm không; có kiểm tra lại không; xử lý thông báo đỏ thế nào ("Để sau" hay "Chọn hạn"); có thử tắt công tắc AI; có dùng Hoàn tác khi AI vừa thêm.
- **Không giải thích:** công tắc "AI tự động"; nhãn "AI". Hướng dẫn trên màn hình có nói, người điều phối không nói thêm.

## Lưu ý khi test (trên Artifact, có hướng dẫn)

**Trước buổi test (làm một lần)**

- **Máy dùng để test:** Artifact đã được chia sẻ, ai có link đều mở được. AI và micro chạy dưới tài khoản claude.ai của người đang xem, và micro không có cho người ngoài tổ chức. Cách chắc nhất vẫn là cho người thử dùng máy của nhóm, đã đăng nhập claude.ai và mở sẵn link. Nếu người thử dùng máy riêng, kiểm tra trước là trang không hiện "Đang dùng kết quả mẫu".
- **Cấp quyền trước:** người điều phối tự mở Artifact, gọi AI một lần (tua 21:00 ở A hoặc B, hoặc mở C) và bấm cho phép khi claude.ai hỏi, bấm micro một lần nếu muốn dùng giọng nói. Như vậy người thử không gặp hộp hỏi quyền giữa phiên.
- **Trình duyệt:** dùng Chrome, Edge hoặc app Claude desktop để micro chạy được. Trình duyệt khác thì micro tự chuyển sang bản demo.
- **AI thật:** kết quả mỗi lần có thể khác bảng mẫu một chút. Nếu thấy dòng "Đang dùng kết quả mẫu" thì AI chưa chạy (chưa cấp quyền hoặc lỗi); kiểm tra trước khi đưa máy.

**Ghi âm và nhật ký**

- Xin phép người thử trước. Ở màn chọn phương án, tick "Ghi âm buổi test khi bắt đầu" rồi mới chọn option; hoặc bấm "Ghi âm buổi test" ở khung bên. Khi đang ghi, khung điện thoại có nhãn đỏ "Đang ghi âm".
- Nhật ký ghi mọi cú bấm, các câu người thử nói (nếu chuyển được lời nói thành chữ) và dòng "⏸ Không bấm gì N giây" khi người thử dừng từ 8 giây trở lên, kèm màn và bước hướng dẫn lúc đó.
- Hết phiên: bấm "Dừng ghi âm", rồi "Tải nhật ký" (và "Tải bản ghi âm" nếu có), **trước khi tải lại trang**. Cột "trong bản ghi" của nhật ký là phút:giây tính từ lúc bắt đầu ghi, để tua đúng đoạn.
- Nếu trang báo không ghi được âm thanh: bật ghi âm trên điện thoại cùng lúc với nút "Ghi âm buổi test"; cột "trong bản ghi" vẫn khớp với file của điện thoại.

**Trước mỗi tester**

- **Tải lại trang** (F5). Hướng dẫn chỉ tự mở lần đầu vào mỗi phương án trong một lần tải trang, và mọi dữ liệu chỉ nằm trong bộ nhớ trang, nên tải lại là tester nào cũng bắt đầu giống nhau.

**Giữa các option của cùng một tester**

- Người điều phối bấm "Đổi phương án", chọn option tiếp theo theo thứ tự xoay vòng, rồi bấm "Bắt đầu lại" để option nào cũng xuất phát từ cùng 7 ghi chú mẫu. Hướng dẫn của option đó sẽ hiện, đưa máy cho người thử. Không giải thích gì thêm.

**Thời gian**

- Hướng dẫn dài 10–15 bước. Đề cho khoảng 4 phút mỗi option: nếu người thử đi theo hướng dẫn thì có thể lâu hơn. Không giục, không bấm hộ; ghi lại thời gian thực tế mỗi option vào phiếu.

## Luồng kiểm tra nhanh

- **B:** tua 21:00 → Xem → quẹt hết thẻ (có Sửa, Để sau, Hoàn tác) → chọn hạn cho việc gửi prototype → tua Thứ Sáu 15:00 → Xong trên thông báo → việc nằm trong "Đã xong", dòng ghi chú bị gạch.
- **A:** tua 21:00 → duyệt 4 ghi chú → chọn giờ nhắc → tua Thứ Sáu 15:00 → Xong.
- **C:** mở app → xử lý thông báo đỏ → tắt rồi bật AI → hoàn tác một việc → tua Thứ Sáu 15:00 → Xong.
- **Cả ba:** thêm việc "mời mentor" qua "+ Thêm việc"; tìm "wifi" (chỉ khớp tiêu đề) và "đào tạo"; "Bắt đầu lại" đưa mọi thứ về ban đầu.
