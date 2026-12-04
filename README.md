# Nhóm Mua Hài – Lab Day 19: Prototype Interview

> Báo cáo nhóm, 6 mục theo đề. Mục 4 và phần bài học phải do chính từng thành viên viết.

## 1. Case của nhóm

- **Case:** Case 5 – Ghi chú: Gom việc từ ghi chú (giữ từ Day 17)
- **Thành viên:** xem [`TEAM.md`](TEAM.md). Nhóm 2 người (giảng viên đã đồng ý): dựng đủ 3 option, chạy 4 phiên test với 4 người đã phỏng vấn ở Day 17 (mỗi người dẫn 2 phiên), có 4 Feedback Note.
- **Repo Day 17:** <https://github.com/linkiewinkie/K5-Track1-Day17-MuaHai>

## 2. Hypothesis Problem

Câu đã chốt ở Chặng 1 của [`three-option-design-sheet.md`](three-option-design-sheet.md):

Khi **[Situation]** một việc cần làm phát sinh lúc đang học hoặc làm việc khác và họ ghi nhanh vào ghi chú (chữ, ảnh chụp, ghi âm) để làm sau, **[User]** người dùng ghi chú trên điện thoại (sinh viên, người đi làm) gặp khó khi **[Job]** quay lại thực hiện đúng lúc những việc đã ghi, bởi vì **[Barrier]** việc nằm lẫn trong ghi chú, không có tín hiệu nhắc và họ thường không tự đặt reminder, dẫn đến **[Consequence]** quên hoặc làm muộn các việc và dự định đã ghi.

- **Bằng chứng Day 17:**
  - P01: "Những lúc mà mình không hài lòng là phải tự nhớ là mình có deadline gì đó và mở ra ghi chú để xem lại."
  - P02: "anh cũng hay quên không set Reminder. Thế nên thỉnh thoảng nó bị quên những cái việc cần..."
- **Bằng chứng làm yếu:** P04 nói việc quan trọng được đặt ở nơi có thông báo nên "sẽ không sao"; chưa ai kể hậu quả cụ thể của một lần quên.
- **Ẩn số buổi test hôm nay muốn trả lời:** khi AI đã tìm ra việc trong ghi chú, người dùng muốn tự duyệt từng việc hay để AI tự thêm và tự nhắc? Họ có kiểm tra lại việc AI tạo không?

## 3. Three Solution Options

Chi tiết: [`three-option-design-sheet.md`](three-option-design-sheet.md) · Link và ghi chú điều phối: [`prototype-link.md`](prototype-link.md)

| Option | Cơ chế | Mức tự trị | Phụ trách | Link |
|---|---|---|---|---|
| **A – Duyệt trong ghi chú** | AI tô vàng dòng có việc ngay trong ghi chú; người dùng chạm từng dòng để tạo việc và chọn nhắc | Thấp | Nguyễn Xuân Khánh Linh | [Mở #a](https://claude.ai/artifact/7WtWZZZ3oGVNKkcqauysA2#a) |
| **B – Duyệt bằng thẻ** | AI soạn sẵn mỗi việc thành thẻ; người dùng quẹt Nhận / Để sau, sửa trước khi nhận | Trung bình | Đặng Minh Thu | [Mở #b](https://claude.ai/artifact/7WtWZZZ3oGVNKkcqauysA2#b) |
| **C – AI tự thêm và nhắc** | AI tự thêm việc và đặt nhắc; chỉ hỏi lại khi hạn mơ hồ; người dùng giám sát, hoàn tác, tắt AI | Cao | Nguyễn Xuân Khánh Linh | [Mở #c](https://claude.ai/artifact/7WtWZZZ3oGVNKkcqauysA2#c) |

Cả ba dùng chung 7 ghi chú mẫu, cùng một lần gọi AI, cùng trang Việc cần làm và cùng cách nhắc. Chỉ khác ở cách kết quả AI tới người dùng và ai quyết định.

## 4. Đóng góp của từng thành viên

> Mỗi người tự viết đoạn của mình: option phụ trách, phần đóng góp vào Human–AI Decision Table, việc hỗ trợ đồng đội, phiên test đã điều phối.

### Nguyễn Xuân Khánh Linh – 2A202603801

- **Option phụ trách:** A (Duyệt trong ghi chú) và C (AI tự thêm và nhắc), vì nhóm thiếu một người.
- **Human–AI Decision Table:** viết cột Option A và Option C; cùng Thu viết hàng "Chung cả 3" và phần Cost of Failure (mục 3.1 của [`three-option-design-sheet.md`](three-option-design-sheet.md)).
- **Prototype:** dựng mã cả ba option bằng Claude Code (màn hình dùng chung, đồng hồ giả lập, bộ máy nhắc, hướng dẫn trên màn hình, ghi âm và nhật ký phiên), tự bấm thử và yêu cầu sửa nhiều lần, đưa lên Artifact claude.ai để test với AI thật.
- **Hỗ trợ đồng đội:** dựng mã Option B (Thu phụ trách) trên cùng dữ liệu và cùng lần gọi AI với A, C; cho dùng laptop trong cả 4 phiên, gồm 2 phiên Thu điều phối; dựng khung các file nộp bài; chuyển ghi chép phiên P03, P04 vào phiếu của Thu.
- **Phiên test điều phối:** P01 (A → B → C) và P02 (B → C → A), phiếu [`prototype-feedback-2A202603801.md`](prototype-feedback-2A202603801.md). Ở P01 đã dẫn dắt quá nhiều (giới thiệu sản phẩm, chỉ cách bấm ít nhất 10 lần, hỏi gợi ý khi chọn option). Ở P02 đã đọc nguyên văn câu mở đầu, hỏi Context Question và 3 câu so sánh, bấm "Bắt đầu lại" giữa các option; vẫn còn 2 lần giải thích hoặc gợi ý (B 04:47, A 10:42).

### Đặng Minh Thu – 2A202604009

- **Option phụ trách:** B (Duyệt bằng thẻ).
- **Human–AI Decision Table:** viết cột Option B; cùng Linh viết hàng "Chung cả 3" và phần Cost of Failure.
- **Phiên test điều phối:** P03 (C → A → B) và P04 (C → B → A), phiếu [`prototype-feedback-2A202604009.md`](prototype-feedback-2A202604009.md). Đọc câu mở đầu, Context Question, Outcome Task và 3 câu so sánh theo kịch bản; phần lớn câu tester hỏi được hỏi ngược lại theo quy tắc 6; mỗi phiên giải thích chức năng 1 lần (P03: "Thêm lời nhắc" ở A; P04: "Để sau" ở B). Ở P04 tự gọi AI và cấp quyền trước khi tester ngồi vào.

## 5. Dữ liệu kiểm thử và bài học

- **Phiên do Nguyễn Xuân Khánh Linh điều phối (P01, P02):** · [phiếu ghi](prototype-feedback-2A202603801.md)
  - **P01** (tại lớp, A → B → C, 6 phút 13 giây): ở A chỉ tạo 1/6 việc từ ghi chú tự gõ rồi bỏ qua lượt tổng kết; ở B bấm "Nhận" liên tục 11 thẻ trong khoảng 30 giây, không mở thẻ nào để sửa, và hiểu "Để sau" là "không đúng"; ở C để AI tự thêm 13 việc, sửa 1 việc, chọn giờ cho 2 việc chưa rõ hạn. Phản ứng với hạn gợi ý cho việc vặt ("vệ sinh không đi giờ này linh tinh không được"). Chọn C sau câu hỏi gợi ý của người điều phối.
  - **P02** (tại lớp, B → C → A, khoảng 15 phút): ở B tự gõ ghi chú riêng, dùng "Xoá hạn" cho Mua giấy A4 ("nhắc làm gì") và hỏi "Để sau thì bao giờ nó nhắc lại?"; ở C không xoá được việc "Chuẩn bị sinh nhật Bin" AI tự thêm từ một dòng chỉ ghi để nhớ, phải hoàn tác cả lô và mất cả việc muốn giữ; tua Thứ Sáu bấm "Xong" 4 lời nhắc để tắt ("chứ đã làm đâu"); ở A không biết AI đã chạy chưa khi ghi chú chưa tô. Chọn B ngay, kèm ý việc có ngày giờ rõ thì cho AI tự thêm như C.
- **Phiên do Đặng Minh Thu điều phối (P03, P04):** · [phiếu ghi](prototype-feedback-2A202604009.md)
  - **P03** (tại lớp, C → A → B, 13 phút 40 giây): ở C để AI tự thêm 7 việc, không mở ghi chú gốc, hoãn cả hai câu hỏi "Chưa rõ hạn" ("phải hỏi nhóm"); tua Thứ Sáu nhận 8 thông báo, bấm "Xong" 4 việc chưa làm ("tớ có làm đâu"); ở A hỏi Thu 3 lần; ở B không hỏi lần nào và mở "Xem ghi chú gốc" lần duy nhất. Chọn B; tự nêu rủi ro "Nếu tối đấy tớ mệt, không mở cái tổng kết ra thì sao?". Context Question: việc được làm nhờ bạn cùng phòng hỏi.
  - **P04** (tại lớp, C → B → A, 15 phút 40 giây): ở C tự viết ghi chú có thời lượng ("chắc mất 3 tiếng") và đổi mức nhắc từ 2 lên 5 tiếng; tua Thứ Sáu nhận 9 thông báo, bấm "Xong" nhầm 4 việc, thấy 2 việc thành "Quá hạn" vì hạn gợi ý; ở B hỏi "để sau có tự nhắc lại không?"; ở A tự tìm ra "Thêm lời nhắc" cho dòng AI bỏ sót. Chọn C vì "giống cách mình đang dùng Claude".
- **Bảng tổng hợp:** [`group-feedback-synthesis.md`](group-feedback-synthesis.md)
- **Next Change:** bỏ hạn gợi ý mặc định ở cả A/B/C. AI chỉ đặt hạn và lời nhắc khi dòng ghi có dấu hiệu thời gian; việc còn lại vào nhóm "Chưa có hạn", không có lời nhắc, không thành "Quá hạn". Căn cứ: P01, P02, P03 phản ứng với hạn gợi ý cho việc vặt ("Mấy cái vặt như mua giấy thì đừng đặt giờ cho anh."); P04 khó chịu khi việc bị báo "Quá hạn" theo hạn AI tự đặt; hạn 18:00 chung làm lời nhắc dồn một lúc, là lúc P02, P03, P04 bấm "Xong" để gạt thông báo dù chưa làm.
- **Still Unproven:** lời nhắc có làm người dùng làm việc hay chỉ giúp thấy việc. Ở Context Question, việc được làm nhờ người khác nhắc (P02 vợ nhắn, P03 bạn cùng phòng hỏi, P04 nhóm "réo"). Duyệt (B) hay tự thêm (C) cũng chưa kết luận được: 2–2, P01 chọn sau câu hỏi gợi ý, P03 có thể chịu ảnh hưởng thứ tự.

## 6. AI Support Log

Chi tiết: [`ai-support-log.md`](ai-support-log.md).

Nguyễn Xuân Khánh Linh dùng Claude Code để viết mã prototype A/B/C, prompt và kết quả AI dựng sẵn, 7 ghi chú mẫu, và để dựng khung các file nộp bài từ repo Day 17. Bên trong prototype, Claude đọc ghi chú để tìm việc, và chức năng chuyển lời nói thành chữ ghi lại lời nói trong phiên test. Đặng Minh Thu dùng Claude để sắp nhật ký app của phiên P03, P04 vào ghi chép, giống cách Linh làm với P01; Thu gửi file, Linh chép vào repo trên máy của Linh. Ghi chép mỗi phiên do chính người điều phối viết (P01, P02: Linh; P03, P04: Thu); phần diễn giải, Next Change, Still Unproven, bảng tổng hợp nhóm và mục 4 do thành viên tự viết. AI hiệu quả nhất ở khâu dựng nhanh ba option dùng chung dữ liệu và sắp nhật ký app của phiên P01 vào phiếu ghi. Nhóm đã phải tự bấm thử và yêu cầu sửa nhiều lần (hướng dẫn trên màn hình, giữ dữ liệu khi đổi phương án, hạn gợi ý). Bản chép lời nói bị nghe sai và không tách người nói, nên người điều phối phải tự đối chiếu.

---

## Pre-flight checklist trước khi nộp

- [x] Repo tên đúng `K5-Track1-Day19-MuaHai`
- [x] `TEAM.md` đủ họ tên, mã học viên, option phụ trách, tester
- [ ] README đủ 6 mục, mục 4 do từng người tự viết
- [ ] Mọi link (prototype, Figma, Docs) mở được cho giảng viên/TA
- [x] A/B/C dùng chung đối tượng, tình huống, nhiệm vụ, dữ liệu mẫu
- [x] Cả 2 thành viên có `prototype-feedback-<MãHọcViên>.md` của phiên mình điều phối (mỗi file 2 phiên, tổng 4 phiên; nhóm 2 người đã được giảng viên đồng ý)
- [x] `group-feedback-synthesis.md` có pattern, Next Change, Still Unproven
- [x] `ai-support-log.md` ghi rõ ai dùng AI vào việc gì
