# Group Feedback Synthesis – Nhóm Mua Hài (Day 19)

> Điền **sau** khi đã có đủ các phiếu `prototype-feedback-<MãHọcViên>.md`. Chỉ lấy dữ kiện từ các phiếu đó, không thêm điều tester không làm hoặc không nói.
>
> Không đếm phiếu kiểu "3 người chọn B" mà không nêu lý do hành vi. Không kết luận giải pháp đã được chứng minh.

**Các phiên đã chạy:** nhóm 2 người (giảng viên đã đồng ý), 4 phiên với 4 người đã phỏng vấn ở Day 17.

| Phiên | Tester | Người điều phối | Thứ tự | Phiếu |
|---|---|---|---|---|
| 1 | P01 | Nguyễn Xuân Khánh Linh | A → B → C | [Phiên 1](prototype-feedback-2A202603801.md) |
| 2 | P02 | Nguyễn Xuân Khánh Linh | B → C → A | [Phiên 2](prototype-feedback-2A202603801.md) |
| 3 | P03 | Đặng Minh Thu | C → A → B | [Phiên 1](prototype-feedback-2A202604009.md) |
| 4 | P04 | Đặng Minh Thu | C → B → A | [Phiên 2](prototype-feedback-2A202604009.md) |

**Giới hạn cần nhớ khi đọc bảng:**
- P01: người điều phối giới thiệu sản phẩm, chỉ cách bấm nhiều lần, câu chọn option là câu hỏi gợi ý; không "Bắt đầu lại" giữa các option; hướng dẫn trên màn hình có lỗi "Bỏ qua bước" (đã sửa trước P02).
- P02, P03, P04: người điều phối giải thích chức năng 1–2 lần (P02: "Để sau" ở B và gợi ý nhìn khung bên ở A; P03: "Thêm lời nhắc" ở A; P04: "Để sau" ở B).
- Nút "Tua tới Thứ Sáu 15:00" dồn mọi lời nhắc của Thứ Năm vào một lúc, nên số thông báo cùng lúc lớn hơn ngoài đời.
- AI thật cho kết quả khác nhau giữa các lần gọi (việc "Mời mentor góp ý" lúc có lúc không).

## 1. Bảng tổng hợp

| Nội dung đối chiếu | P01 | P02 | P03 | P04 | Pattern lặp lại hoặc điểm đối lập |
|---|---|---|---|---|---|
| **First Action:** điểm chạm đầu tiên | A: bấm "Bỏ qua bước" của hướng dẫn, "Quay lại", rồi tự bấm nút bút để viết ghi chú | B: đọc bong bóng 1/12 khoảng 6 giây, bấm nút bút, không dùng "Điền danh sách đi chợ mẫu", tự gõ ghi chú của mình ("Thôi anh gõ cái của anh.") | C: đọc bong bóng 11 giây, bỏ qua nút bút đang được tô để bấm "Để sau" ×2 trên thông báo đỏ "Chưa rõ hạn"; rồi tự gõ ghi chú của mình | C: bấm "Để sau" ×2 trên thông báo đỏ "Chưa rõ hạn" trước khi bấm "Tiếp" của hướng dẫn; rồi tự gõ ghi chú để thử ("Mình thử cái của mình xem nó có hiểu không.") | **Lặp lại:** ở option đầu tiên, P02, P03, P04 đều tự gõ ghi chú của mình thay vì dùng ghi chú mẫu. Ở C, P02, P03, P04 đều gạt thông báo đỏ "Chưa rõ hạn" bằng "Để sau" trước khi theo hướng dẫn. Từ option thứ hai trở đi, tester thoát hướng dẫn sớm (P02 A ở 2/15, P03 B ở 1/12, P04 A ở 1/15) |
| **Major Breakdown:** điểm tắc lớn nhất | Hướng dẫn trên màn hình ("Bỏ qua bước" tự chuyển màn, mất ghi chú đang gõ ở C); nghĩa của "Để sau" ở B | Tua Thứ Sáu 15:00 dồn 5–6 thông báo, bấm "Xong" 4 lời nhắc ở C để tắt ("Anh bấm Xong cho nó tắt đi thôi, chứ đã làm đâu."); ở C không xoá được đúng một việc AI thêm sai, phải hoàn tác cả lô | Tua Thứ Sáu ở C ra 8 thông báo ("+7 thông báo"), bấm "Xong" 4 lời nhắc ("Ơ nó cho vào Đã xong hết rồi, tớ có làm đâu."); ở A dòng mentor không tô, hỏi Thu 3 lần | Tua Thứ Sáu ở C ra 9 thông báo ("+8 thông báo"), bấm "Xong" 4 lời nhắc ("Ơ, đã xong? Mình chưa ôn mà."); 2 việc thành "Quá hạn" vì hạn gợi ý ("Hạn này nó tự đặt, giờ nó bảo mình quá hạn."); "Để sau" ở B không có nhắc | **Lặp lại (P02, P03, P04):** khi nhiều lời nhắc đến cùng lúc, "Xong" bị dùng để gạt thông báo, và cả ba đều tự nói ra là chưa làm việc đó. Lời nhắc dồn vì mọi việc không có giờ đều nhận hạn gợi ý 18:00 Thứ Năm (nhắc 16:00); nút tua làm số thông báo lớn hơn, nhưng không tạo ra việc dồn giờ |
| **Control Taken:** cách lấy lại quyền kiểm soát | A: "Dời hạn" đổi mức nhắc; B: "Để sau" 2 thẻ; C: sửa 1 việc, "Chọn hạn" 2 việc. Không dùng Hoàn tác, công tắc AI | B: "Sửa" → "Xoá hạn" (Mua giấy A4), "Để sau" 2 thẻ rồi nhận lại 1; C: tắt rồi bật AI, "Hoàn tác các việc AI vừa thêm" (mất cả việc muốn giữ), "Để sau" 3 lần trên thông báo đỏ, không "Chọn hạn"; A: "Thêm lời nhắc" (sửa ngày, giờ), "Bỏ qua" Mua giấy A4 | C: "Để sau" 4 lần trên thông báo "Chưa rõ hạn", mở rồi đóng "Chọn hạn" ("phải hỏi nhóm"), tắt rồi bật AI, bỏ đánh dấu xong 1 việc; A: "Bỏ qua" Mua giấy A4, "Gộp", "Thêm lời nhắc" (sau khi Thu chỉ); B: quẹt trái Mua giấy A4, "Xem ghi chú gốc" 1 lần. Không dùng Hoàn tác | C: "Chọn hạn" + tự chọn nhắc trước 5 tiếng, tắt rồi bật AI, "Hoàn tác" trên toast 1 lần (3 việc xong nhầm không khôi phục), "Dời hạn" 1 việc quá hạn; B: "Sửa" đổi danh sách, "Hoàn tác" 1 lần, "Xem ghi chú gốc" 1 lần; A: tự tìm ra "Thêm lời nhắc", "Gộp", không chạm Mua giấy A4 | **Lặp lại:** việc vặt bị loại bằng mọi đường có sẵn ("Mua giấy A4": P02 "Xoá hạn" và "Bỏ qua", P03 "Bỏ qua" và "Để sau", P04 không chạm). Công tắc AI: P02, P03, P04 tắt rồi bật lại ngay, chỉ để thử. Hoàn tác gần như không dùng (P02 một lần cả lô, P04 một lần trên toast). Câu hỏi "Buổi họp mai lúc mấy giờ?" không ai trả lời ở B và C; tester nhận "hạn gợi ý 09:00" hoặc để sau ("Họp mấy giờ thì anh làm sao biết, đâu phải nhóm anh.") |
| **Selected Option** | Option C (sau câu hỏi gợi ý) | Option B (trả lời ngay, không bị gợi ý) | Option B (câu hỏi mở; B là option cuối P03 dùng) | Option C (câu hỏi mở) | **Đối lập:** 2 B, 2 C, không ai chọn A. Người chọn B muốn tự quyết việc nào vào danh sách (P02: C "thêm linh tinh, cái sinh nhật ấy, xong còn không xoá được"; P03: "cái nào của mình thì quẹt nhận"). P04 chọn C vì quen giao hết cho AI rồi xem lại ("giống cách mình đang dùng Claude"); P01 chọn C sau câu hỏi gợi ý. A bị chê phải bấm từng dòng (P02, P03, P04). P02 và P03 cùng nêu kiểu lai: việc có hạn rõ như nộp báo cáo thì cho AI tự thêm như C |
| **Key Trade-off** | Để AI tự thêm, nhưng vẫn muốn "phải duyệt" việc AI chưa chắc; không muốn hạn gợi ý cho việc vặt | Chấp nhận duyệt từng thẻ mỗi tối để không có việc "linh tinh"; "Mấy cái vặt như mua giấy thì đừng đặt giờ cho anh."; lo sẽ không mở tổng kết 21:00 | Chấp nhận mở tổng kết và quẹt mỗi tối để tự quyết; không muốn AI đoán giờ của việc phụ thuộc người khác; lo "Nếu tối đấy tớ mệt, không mở cái tổng kết ra thì sao?" | Để AI tự thêm và tự đặt nhắc, đổi lại muốn tự nói hạn và thời lượng ("hoặc nó phải hỏi mình"); chấp nhận hạn gợi ý ("có cái nhắc còn hơn không") nhưng không chấp nhận nó thành "Quá hạn" | **Lặp lại:** cả 4 để AI đọc và gom việc, còn phần giờ giấc (hạn, thời lượng, giờ họp) thì muốn tự nói. P01, P02, P03 phản ứng với hạn gợi ý cho việc không có giờ; P04 chấp nhận lúc đầu nhưng phản ứng khi việc thành "Quá hạn". Hai người chọn B cùng lo sẽ không mở tổng kết 21:00 |

## 2. Theo từng option (tuỳ chọn, giúp tìm pattern)

| | Option A | Option B | Option C |
|---|---|---|---|
| Chỗ tester dừng lâu / hỏi | Mở ghi chú khi chưa có tổng kết, thấy không có dòng tô thì không biết AI đã chạy chưa (P02 9 và 14 giây, "Không có gì à?"; P04 12 giây, "Cái này phải tua tối mới có à?"). Dòng AI bỏ sót (mentor): P03 hỏi Thu, P04 tự tìm ra "Thêm lời nhắc". P02 hỏi "Thế mấy dòng kia anh phải tự bấm từng cái à?" | Nghĩa của "Để sau": P01 hiểu là "không đúng", P02 và P04 hỏi có nhắc lại không. Sheet "Chọn hạn" của việc hạn mơ hồ (P02 9 và 11 giây). Bộ đếm "4 / 8" ở tổng kết (P02, lỗi prototype). P03 không hỏi lần nào | Thông báo đỏ "Chưa rõ hạn" hiện trước khi hướng dẫn tới bước nói về nó (P02, P03, P04). Không xoá được một việc AI thêm (P02: "Sao không xoá được cái này?"). "Hoàn tác các việc AI vừa thêm" bỏ những việc nào (P04, 9 giây). "Xong" trên lời nhắc làm gì (P03: "bấm Xong là nó tắt thông báo đi hả Thu?") |
| Tester có kiểm tra ghi chú gốc không | Không cần nút riêng vì việc được tô ngay trong ghi chú. P02, P03, P04 đọc hạn điền sẵn ở sheet "Thêm lời nhắc" và sửa (P02 sửa thành 17:00 Thứ Sáu; P03, P04 dời mentor sang 07/12), nhưng thường bấm "Tạo việc" không đọc hạn ở các dòng vàng (P03, P04). P03 đọc dòng "Thu làm phần khảo sát" và tự xác nhận AI bỏ đúng | P01, P02: không. P03, P04: mỗi người 1 lần, cùng ở thẻ mentor. P02, P03, P04 đọc nhãn "Gộp 2 dòng trùng"; P01 nhận 11 thẻ trong khoảng 30 giây không mở thẻ nào | P01, P02, P03: không. P04: 1 lần (Mua giấy A4). Khi lời nhắc dồn, P02, P03, P04 bấm "Xong" không đọc nội dung |
| Tester dùng Sửa / Hoàn tác / Bỏ / tắt AI | "Bỏ qua" (P02, P03), "Gộp" (P03, P04), "Thêm lời nhắc" (P02, P03, P04), "Dời hạn" (P01). Không dùng Hoàn tác | "Để sau" (cả 4), "Sửa" (P02 xoá hạn, P04 đổi danh sách), "Nhận với hạn gợi ý" (cả 4), Hoàn tác (P04 1 lần) | Tắt rồi bật công tắc AI (P02, P03, P04). "Hoàn tác các việc AI vừa thêm" (P02, mất cả việc muốn giữ). "Chọn hạn" (P01 2 việc, P04 1 việc). "Xong" để gạt lời nhắc (P02, P03, P04 mỗi người 4 lần) |

## 3. Quyết định của nhóm

- **Đúng MỘT Next Change cho vòng tiếp theo:** bỏ hạn gợi ý mặc định, áp dụng cho cả A/B/C. AI chỉ đặt hạn và lời nhắc khi dòng ghi có dấu hiệu thời gian (ngày, giờ, "t7", "trước 17:00 thứ Sáu", "tuần sau"). Việc không có dấu hiệu thời gian vào nhóm "Chưa có hạn", không có lời nhắc và không bao giờ thành "Quá hạn"; người dùng tự thêm hạn nếu muốn.
- **Dữ kiện cụ thể từ các phiên dẫn tới quyết định này:**
  - P01 (B 04:14, C 05:57): "vệ sinh không đi giờ này linh tinh không được", "Hạ này thì không nên recommend nhé"; khi bị hỏi hạn thì nhập giờ tuỳ ý (21:43, 23:40).
  - P02: B 04:23 "Xoá hạn" Mua giấy A4 ("Mua giấy thì đi ngang qua thì mua, nhắc làm gì."); C 06:40 "Nhưng đi chợ mà cũng hạn 6 giờ chiều mai à?"; câu so sánh 2 "Mấy cái vặt như mua giấy thì đừng đặt giờ cho anh."
  - P03: C 01:36 "Tớ trả Hà lúc nào chả được, sao lại 6 giờ."; A 05:53 "Mua giấy thì cần gì nhắc", bấm "Bỏ qua".
  - P04: C 06:15 "Hạn này nó tự đặt, giờ nó bảo mình quá hạn."; câu so sánh 3 "mấy cái hạn nó tự đặt rồi tự báo quá hạn, kiểu chưa làm gì đã trễ."
  - Hạn gợi ý 18:00 cho mọi việc không có giờ làm lời nhắc dồn vào cùng một giờ, là lúc P02, P03, P04 bấm "Xong" để gạt thông báo (mỗi người 4 lần ở C) dù chưa làm.
  - Các lỗi prototype trong phiếu (thông báo không có nút đóng, "Nhắc lại sau" bị chặn với việc quá hạn, bộ đếm "4 / 8" ở B, không xoá được việc trong "Cần bạn xem" ở C…) sửa trước vòng sau, không tính là Next Change.
- **Still Unproven sau các phiên test:** lời nhắc có làm người dùng làm việc, hay chỉ giúp họ thấy việc. Ở Context Question, việc được làm nhờ người khác nhắc: P02 "vợ nhắn nhắc", P03 bạn cùng phòng hỏi "nộp chưa", P04 "nhóm réo trên Messenger". P04 nói "nhắc thì mình thấy việc thôi", và trong test cả P02, P03, P04 gạt lời nhắc bằng "Xong" khi chưa làm. Câu hỏi đi kèm, cũng chưa có câu trả lời:
  - Bỏ hạn gợi ý có làm việc không có giờ (P04: tự học, "Ôn SQL") bị quên nhiều hơn không.
  - Duyệt (B) hay tự thêm (C): kết quả 2–2, P01 chọn sau câu hỏi gợi ý, P03 có thể chịu ảnh hưởng thứ tự (B là option cuối). Kiểu lai P02 và P03 nêu (việc có hạn rõ thì AI tự thêm, việc còn lại tự duyệt) mới là lời nói, chưa được thử.
  - Ngoài đời người chọn B có mở tổng kết 21:00 mỗi tối không (P02, P03 đều nói có thể không mở).

## 4. Câu kết luận (theo chuẩn của đề)

"Với Hypothesis Problem này, nhóm đã thử nghiệm ba hướng giải quyết đối lập. Người dùng thực tế đã thao tác **tự gõ ghi chú của chính mình, loại việc vặt bằng "Xoá hạn", "Bỏ qua" hoặc "Để sau", và khi nhiều lời nhắc đến cùng lúc thì bấm "Xong" để gạt thông báo dù chưa làm việc** và gặp trở ngại ở **hạn gợi ý 18:00 mà AI gán cho mọi việc không có giờ: việc vặt bị đặt giờ, lời nhắc dồn vào cùng một lúc, và việc chưa làm bị báo "Quá hạn"**, do đó ở vòng phát triển tiếp theo nhóm quyết định sẽ **chỉ đặt hạn và lời nhắc khi ghi chú có dấu hiệu thời gian, việc còn lại vào nhóm "Chưa có hạn" không có lời nhắc**."

🚪 **Gate 5:** đủ 4 phiếu độc lập · có điểm lặp lại hoặc mâu thuẫn · 1 Next Change · 1 Still Unproven. ☑ Đạt
