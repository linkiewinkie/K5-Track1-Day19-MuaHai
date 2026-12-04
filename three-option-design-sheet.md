# Three-Option Design Sheet – Nhóm Mua Hài (Day 19)

> Nguồn Day 17: <https://github.com/linkiewinkie/K5-Track1-Day17-MuaHai> (README mục 2 và mục 4).

---

## Chặng 1 – Khoá giả thuyết (15 phút)

### 1.1 Đọc lại Insight Summary Day 17

- **Insight làm điểm tựa cho prototype hôm nay:** Insight 1 + 2 của Day 17. Người dùng không quay lại việc đã ghi nếu không có gì nhắc, và việc được hoàn thành chủ yếu nhờ tín hiệu từ bên ngoài (thông báo, người khác nhắc).
- **Ẩn số muốn buổi thử hôm nay trả lời:** Khi AI đã tìm ra việc trong ghi chú, người dùng muốn tự duyệt từng việc hay để AI tự thêm và tự nhắc? Họ có kiểm tra lại việc AI tạo không?

### 1.2 Hypothesis Problem (5 thành tố)

Viết lại từ "Problem Hypothesis ưu tiên" của Day 17. **Hypothesis Problem nhóm chốt:**

Khi **[Situation]** một việc cần làm phát sinh lúc đang học hoặc làm việc khác và họ ghi nhanh vào ghi chú (chữ, ảnh chụp, ghi âm) để làm sau, **[User]** người dùng ghi chú trên điện thoại (sinh viên, người đi làm) gặp khó khi **[Job]** quay lại thực hiện đúng lúc những việc đã ghi, bởi vì **[Barrier]** việc nằm lẫn trong ghi chú, không có tín hiệu nhắc và họ thường không tự đặt reminder, dẫn đến **[Consequence]** quên hoặc làm muộn các việc và dự định đã ghi.

- **Bằng chứng từ Insight Summary Day 17** (nguyên văn, đã có trong repo Day 17):
  - P01: "Những lúc mà mình không hài lòng là phải tự nhớ là mình có deadline gì đó và mở ra ghi chú để xem lại."
  - P02: "anh cũng hay quên không set Reminder. Thế nên thỉnh thoảng nó bị quên những cái việc cần..."
  - P04: "hầu như là mình sẽ đều dựa vào những cái nơi mà nền tảng có thông báo."
  - P03: "hầu hết là sẽ là nó sẽ nhờ ai đấy để nhắc lại."
- **Bằng chứng làm yếu giả thuyết (phải giữ, không giấu):** P04 nói việc quan trọng được đặt ở nơi có thông báo nên "sẽ không sao"; chưa ai kể hậu quả cụ thể của một lần quên.
- **Ẩn số then chốt chưa được chứng minh:** (1) Thông báo giúp họ làm việc hay chỉ giúp họ nhìn thấy việc? (2) Người dùng tin việc và lời nhắc do AI tự tạo đến mức nào?

🚪 **Gate 1:** đủ 5 thành tố · có ≥ 1 bằng chứng Day 17 · có ≥ 1 ẩn số. ☑ Đạt

---

## Chặng 2 – Ba Solution Options (20 phút)

### 2.1 Từ Solution Parking Lot Day 17

| Ý tưởng Day 17 | Dùng cho |
|---|---|
| 6. AI nhận diện task từ chữ, ảnh, voice, đề xuất deadline để người dùng xác nhận | Option B (gần nhất), cũng là nền chung của A và C |
| 2. Reminder thủ công với thời gian do người dùng chọn | Tinh thần của Option A (người dùng tự quyết từng việc) |
| Nhóm bổ sung: AI tự thêm việc rõ ràng và tự đặt nhắc, chỉ hỏi lại khi hạn mơ hồ; người dùng giám sát, hoàn tác, tắt AI | Option C (AI tự thêm và nhắc, người dùng giám sát) |

> Ghi chú: Option C không có sẵn trong Parking Lot. Nhóm bổ sung để có một đầu "tự trị cao" trên phổ, đúng điều kiện mở rộng ở đề bài.

### 2.2 Comparison Contract

#### 🔒 Giữ nguyên ở cả A/B/C (70%)

| Thành phần | Quyết định chung |
|---|---|
| **Target User** | Người dùng ghi chú trên điện thoại, hay ghi việc cần làm lẫn trong ghi chú (chữ, ảnh, ghi âm) |
| **Situation** | Thứ Tư 16:45, sau một ngày học/làm đã ghi nhiều ghi chú; tối nay (21:00) và thứ Sáu là các mốc có việc |
| **Task** | Biến các việc của chính mình trong ghi chú thành việc có hạn và lời nhắc, để không quên trước thứ Sáu |
| **Desired Outcome** | Mọi việc của mình nằm trong "Việc cần làm" với hạn và lời nhắc đúng; việc của người khác và thông tin thuần (SĐT, bài giảng) không bị thêm; ghi chú khoá không bị đọc |
| **Content / Data Fixture** | 7 ghi chú mẫu giống hệt nhau (`prototype/js/data.js`): Họp nhóm môn PM, Chụp bảng (ảnh), Ghi âm, Bài giảng JTBD, Ghi nhanh, SĐT phòng đào tạo, Mật khẩu wifi (khoá). Cùng một lần gọi AI, cùng giao diện, cùng trang Việc cần làm, cùng bộ máy nhắc |

#### 🔀 Khác nhau giữa A/B/C (30%)

| Tiêu chí | Option A – Duyệt trong ghi chú | Option B – Duyệt bằng thẻ | Option C – AI tự thêm và nhắc |
|---|---|---|---|
| **Solution Mechanism** | AI tô vàng các dòng có việc ngay trong ghi chú; người dùng chạm từng dòng để tạo việc | AI soạn sẵn mỗi việc thành một thẻ (tên, hạn, nhắc, câu gốc); người dùng quẹt Nhận / Để sau | AI tự thêm việc rõ ràng vào Việc cần làm và tự đặt nhắc; chỉ hỏi lại khi hạn mơ hồ |
| **User Action** | Đọc ghi chú, chạm dòng vàng, sửa tên/hạn/nhắc, bấm Tạo việc hoặc Bỏ qua; tự thêm lời nhắc cho dòng AI bỏ sót | Quẹt/bấm từng thẻ, Sửa trước khi nhận, trả lời câu hỏi hạn khi thẻ có hạn mơ hồ | Không phải làm gì với việc rõ ràng; trả lời thông báo "Chưa rõ hạn"; kiểm tra, sửa, hoàn tác hoặc tắt AI nếu muốn |
| **AI Action** | Tìm việc, tô vàng dòng nguồn, gợi ý tên và hạn | Tìm việc, gộp trùng, soạn thẻ có hạn, nhắc và danh sách đề xuất | Tìm việc, gộp trùng, tự tạo việc, tự đặt nhắc, gửi thông báo hỏi lại |
| **Trigger** | Khi lưu một ghi chú mới (thông báo "Ghi chú mới có việc") và khi người dùng mở Tổng kết 21:00 | Như A | Khi mở app và mỗi lần lưu ghi chú, tự chạy |
| **Primary Trade-off** | Kiểm soát cao, thấy rõ nguồn trong ghi chú; đổi lại phải tự chạm từng dòng, tốn thao tác | Nhanh hơn A, vẫn giữ quyền quyết; đổi lại người dùng thấy thẻ tách khỏi ngữ cảnh ghi chú | Gần như không tốn công; đổi lại khó biết AI đã thêm gì, dễ tin nhầm hoặc có việc rác |

### 2.3 Distance Check (không nhắc màu, bố cục, câu chữ)

- **A khác B ở chỗ:** ở A người dùng tạo việc từ chính dòng ghi chú, AI chỉ chỉ ra chỗ; ở B AI đã soạn xong việc hoàn chỉnh và người dùng chỉ chấp nhận hoặc hoãn.
- **B khác C ở chỗ:** ở B không việc nào vào danh sách nếu người dùng chưa đồng ý; ở C việc vào danh sách trước, người dùng chỉ can thiệp sau (sửa, hoàn tác, tắt).
- **A khác C ở chỗ:** A đặt quyền quyết định ở từng dòng ghi chú trước khi có việc; C đặt quyền quyết định ở mức giám sát sau khi AI đã hành động.

### 2.4 Vị trí trên phổ tự trị

| Mức | Option |
|---|---|
| Thấp – User-led / In-line copilot | **A**: AI chỉ đánh dấu tại chỗ, người dùng làm |
| Trung bình – Co-creation | **B**: AI soạn nháp, người dùng duyệt |
| Cao – AI-initiated with review | **C**: AI tự làm, người dùng giám sát, AI hỏi khi không chắc |

🚪 **Gate 2:** cùng user, cùng task, cùng đích · 3 cơ chế khác nhau. ☑ Đạt

---

## Chặng 3 – Human–AI Design Pass (30 phút)

**Điểm tương tác then chốt:** lúc kết quả AI ("việc tìm được trong ghi chú") được đưa tới người dùng và quyết định việc đó có vào danh sách nhắc hay không.

**Cái giá khi AI sai (Cost of Failure):**
- Bỏ sót việc → người dùng quên, đúng pain của Day 17. Khó thấy vì việc bị sót không hiện ra đâu cả.
- Thêm nhầm việc (việc của người khác, thông tin thuần) → danh sách rác, mất niềm tin.
- Sai hạn → nhắc sai giờ, có thể nguy hiểm hơn không nhắc. AI vì vậy không được tự đoán hạn khi ghi chú mơ hồ.

### 3.1 Human–AI Decision Table

| Trụ cột | Option A | Option B | Option C |
|---|---|---|---|
| **1. Expectation** | Vệt vàng = AI cho là việc. Chạm dòng không vàng hiện "AI chưa nhận dòng này là việc" kèm nút Thêm lời nhắc, nói rõ AI có thể bỏ sót | Đầu màn tổng kết có dòng "AI tìm thấy N việc. AI có thể bỏ sót, bạn thêm được ở Việc cần làm." | Nhãn "AI" trên việc AI tự thêm; thông báo "AI đã thêm N việc"; công tắc "AI tự động" nói rõ AI đang tự làm |
| **2. Role & Agency** | **Ask (mức nhẹ nhất):** AI chỉ đánh dấu, không tạo việc. Người dùng tạo từng việc vì người dùng hiểu ngữ cảnh ghi chú nhất | **Ask:** AI soạn việc, người dùng Nhận mới vào danh sách. Hạn mơ hồ thì hỏi lại trước khi nhận | **Act** với việc có hạn rõ hoặc không có hạn (hạn gợi ý, nhắc trước 2 tiếng); **Ask** khi hạn mơ hồ ("Chưa rõ hạn" + câu hỏi); **Don't Act**: không đoán hạn, không đọc ghi chú khoá, không lấy việc của người khác |
| **3. Evidence & Uncertainty** | Bằng chứng nằm ngay trong ghi chú gốc (dòng được tô). Hạn mặc định ghi "Hạn gợi ý" | Thẻ có câu trích từ ghi chú, nút "Xem ghi chú gốc", nhãn "Gộp 2 dòng trùng", "AI chưa chắc" khi độ tự tin thấp, danh sách có dấu "?" khi AI không chắc | Mỗi việc có "Xem ghi chú gốc"; "Hạn gợi ý" khi ghi chú không nói hạn; việc mơ hồ nằm ở "Cần bạn xem" viền đỏ kèm câu hỏi |
| **4. Control & Recovery** | Tạo việc / Bỏ qua, sửa tên-hạn-nhắc trước khi tạo, chạm dòng đã có việc để xem và Sửa, Hoàn tác trên toast, thêm lời nhắc cho dòng AI bỏ sót | Nhận / Để sau / Sửa / Bỏ, Hoàn tác mỗi lần quẹt, mục "Để sau" để quay lại sau | Hoàn tác cả lô việc AI vừa thêm, Chọn hạn / Để sau, tắt công tắc AI, sửa hoặc xoá từng việc |
| **Chung cả 3** | **Hướng dẫn trên màn hình** lần đầu vào mỗi phương án, tô sáng chỗ cần bấm và nói AI làm gì (Expectation); bấm "Thoát" để tự dùng · Nút **Dừng** khi AI đang đọc · "+ Thêm việc" để tự thêm · khi AI lỗi hoặc không có quyền thì dùng kết quả mẫu và báo "Đang dùng kết quả mẫu", ghi chú không bị mất · "Bắt đầu lại" đưa về ban đầu | | |

> **Người đóng góp:** cột Option A và Option C: Nguyễn Xuân Khánh Linh · cột Option B: Đặng Minh Thu · hàng "Chung cả 3" và phần Cost of Failure: cả nhóm.

### 3.2 Feedback & Data Check

- **Phản hồi:** prototype không học từ phản hồi. Nhận, bỏ, sửa chỉ ảnh hưởng phiên hiện tại.
- **Dữ liệu:** ghi chú không khoá được gửi cho Claude (chạy dưới tài khoản claude.ai của người đang xem). Ghi chú khoá không bao giờ rời trang. Không lưu gì sau khi tải lại trang. Có nút "Xóa tất cả ghi chú".
- **Ở bản thật:** người dùng chọn được ghi chú nào cho AI đọc (khoá ghi chú hoặc tắt AI), xoá được việc và lời nhắc AI đã tạo, và xoá được toàn bộ dữ liệu đã gửi cho AI.

🚪 **Gate 3:** ranh giới người/AI rõ · agency cân với rủi ro · luôn có đường sửa/khôi phục. ☑ Đạt

---

## Chặng 4 – Micro-prototype

- **Link và ghi chú cho người điều phối (annotation A/B/C):** xem [`prototype-link.md`](prototype-link.md).
- **Nhóm chốt:** test trên Artifact claude.ai (AI thật), có bật hướng dẫn trên màn hình. Cách chuẩn bị máy, tải lại trang giữa các tester: mục "Lưu ý khi test" trong `prototype-link.md`.
- **3 màn theo đề:** (1) Common context = trang Ghi chú với 7 ghi chú mẫu · (2) Critical interaction = tô vàng (A) / thẻ quẹt (B) / AI tự thêm + "Cần bạn xem" (C) · (3) Result = trang Việc cần làm, lời nhắc khi tua tới thứ Sáu 15:00.
- **Test-ready:** ☐ tự vận hành không cần giải thích · ☑ cùng điểm xuất phát · ☑ dữ liệu chân thực · ☑ thấy nút sửa/hoàn tác · ☑ có "Bắt đầu lại".
  - Chưa tick "tự vận hành", vì cả 4 phiên đều có lúc người thử cần người điều phối:

| Phiên | Số lần tester hỏi người điều phối | Người điều phối tự giải thích / gợi ý |
|---|---|---|
| P01 | A: ít nhất 3 · B, C: không ghi nhận | Chỉ cách bấm ít nhất 10 lần. Lỗi "Bỏ qua bước" tự chuyển màn, làm mất ghi chú đang gõ ở C |
| P02 | B: 1 · C: 1 · A: 1 | 2 lần: "Để sau" ở B (04:47), gợi ý nhìn khung bên để tìm nút tua ở A (10:42) |
| P03 | C: 1 · A: 3 · B: 0 | 1 lần: "Thêm lời nhắc" ở A (05:09) |
| P04 | C: 1 · B: 1 · A: 1 | 1 lần: "Để sau" ở B (09:42) |

  - Lỗi "Bỏ qua bước" của P01 đã sửa và không lặp lại ở P02–P04. Chỗ người thử còn cần hỏi lặp lại ở 3 điểm: nghĩa của "Để sau" ở B (P01, P02, P04), A không có dòng tô khi chưa tua 21:00 nên không biết AI đã chạy chưa (P02, P04), và dòng AI bỏ sót ở A (P03).

### Hai điểm nhóm làm lệch so với đề (ảnh hưởng Gate 4)

- **Dùng AI thật thay vì kết quả AI dựng sẵn.** Đề yêu cầu không nối API thật. Nhóm chọn chạy Claude trên Artifact để người thử tự gõ ghi chú của mình và thấy AI xử lý thật (P02, P03, P04 đều làm vậy). Cái giá: kết quả AI khác nhau giữa các lần gọi, ví dụ việc "Mời mentor góp ý" có ở C và B nhưng không có ở A trong phiên P03. Như vậy dữ liệu mà A/B/C đưa tới người thử không hoàn toàn giống nhau, làm yếu phần 70% giữ nguyên. Vòng sau: test bằng kết quả dựng sẵn (`ai-fallback.js` đã có) cho 7 ghi chú mẫu; chỉ dùng AI thật cho ghi chú người thử tự gõ.
- **Hướng dẫn trên màn hình quá dài và không đều giữa các option** (A 15 bước, B 12, C 10). Thực tế người thử bỏ hướng dẫn rất sớm từ option thứ hai trở đi: P02 thoát A ở bước 2/15 ("Mười lăm bước à."), P03 thoát B ở bước 1/12, P04 thoát A ở bước 1/15 ngay khi thấy "1 / 15" ("Mười lăm bước á."). Bong bóng còn che nội dung (C bước 9 ở P02, B bước 9 ở P04), và ở C thông báo đỏ "Chưa rõ hạn" hiện từ bước 1 trong khi tới bước 7 hướng dẫn mới nói về nó. Hướng dẫn dài gần như là một màn onboarding, thứ đề bảo không cần làm, và nó che mất việc đo xem giao diện có tự giải thích được không. Vòng sau: hướng dẫn chỉ còn 1–2 dòng giải thích AI làm gì, cùng độ dài ở cả ba option. Phần còn lại để giao diện tự giải thích.

> Hai điểm trên và các lỗi prototype trong phiếu sẽ được sửa trước vòng test sau. Chúng không phải Next Change: Next Change của nhóm vẫn chỉ có một, ghi ở `group-feedback-synthesis.md`.

🚪 **Gate 4:** người lạ tự làm xong cùng nhiệm vụ qua A, B, C. ☐ **Chưa đạt đầy đủ.** Prototype chạy hết luồng A, B, C và có "Bắt đầu lại". Sau khi sửa lỗi của P01, mỗi phiên P02–P04 chỉ còn 1–2 lần người điều phối giải thích. Tuy vậy vẫn chưa có tester nào đi hết cả ba option mà không cần hỏi, và kết quả AI thật không giống nhau giữa các option.

---

## Chặng 5 – Kịch bản kiểm thử (15 phút)

### Câu mở đầu (đọc nguyên văn)

"Chào bạn, hôm nay nhóm mình đang thử nghiệm ba phương án thiết kế giao diện tương tác Người – AI khác nhau, hoàn toàn không phải đang kiểm tra năng lực của bạn. Trong buổi này không có câu trả lời nào là đúng hay sai cả. Bạn cứ thoải mái tự do thao tác và nói to những gì mình đang suy nghĩ; mình sẽ chỉ ngồi quan sát và hạn chế tối đa việc can thiệp hay hướng dẫn để xem giao diện có tự thân giải thích được hay không nhé."

### Relevant Context Question (tối đa 2 phút)

"Lần gần nhất bạn ghi một việc cần làm vào ghi chú là khi nào? Sau đó việc ấy diễn ra thế nào?"

Câu hỏi không gợi ý nguyên nhân hay khó khăn (Day 17 đã rút kinh nghiệm hỏi dẫn dắt).

### Outcome Task (nói đích đến, không chỉ nút)

"Hôm nay là thứ Tư, bạn đã ghi khá nhiều ghi chú trong ngày. Trong tình huống này, bạn hãy thử sử dụng từng phương án thiết kế để **chắc chắn rằng những việc bạn cần làm trong các ghi chú sẽ được nhắc đúng lúc, trước khi hết tuần.**"

Dùng đúng một câu này cho cả A, B, C.

### Thứ tự xoay vòng

Nhóm 2 người (giảng viên đã đồng ý), 4 tester là 4 người đã phỏng vấn ở Day 17. Với 4 thứ tự này, option nào cũng được thử ở vị trí đầu, giữa và cuối ít nhất một lần.

| Tester | Thứ tự | Người điều phối |
|---|---|---|
| P01 | A → B → C | Nguyễn Xuân Khánh Linh |
| P02 | B → C → A | Nguyễn Xuân Khánh Linh |
| P03 | C → A → B | Đặng Minh Thu |
| P04 | C → B → A | Đặng Minh Thu |

### 7 hành vi cần quan sát

First Action · Hesitation (> 3 giây) · Evidence Read / Ignored · Misunderstanding · Help Needed (đếm số lần) · Correction / Recovery · Selected Option & Trade-offs. Ghi vào phiếu `prototype-feedback-<MãHọcViên>.md`.

### 6 quy tắc điều phối

1. Chỉ tester chạm chuột/bàn phím. 2. Cùng một task cho A, B, C. 3. Không giải thích icon, nút. 4. Không lấp khoảng im lặng. 5. Không hỏi "Bạn có thích không?". 6. Bị hỏi "cái này hoạt động thế nào?" thì hỏi lại "Theo bạn nó nên hoạt động thế nào?".

### Câu hỏi cứu hộ khi tester bế tắc

- "Bạn cứ thoải mái nói to ra những suy nghĩ đang xuất hiện trong đầu mình nhé."
- "Bạn dự định sẽ làm gì tiếp theo trên màn hình này?"
- "Theo cảm nhận của bạn, hệ thống này nên phản hồi như thế nào thì bạn sẽ thấy yên tâm nhất?"

### Câu hỏi so sánh (phút 14–18)

1. "Đặt mình vào tình huống công việc thực tế này, bạn sẽ chọn sử dụng Option A, Option B hay Option C? Vì sao bạn lại đưa ra lựa chọn đó?"
2. "Ở phương án bạn vừa chọn, bạn muốn tự tay mình làm khâu nào nhất và bạn sẵn lòng giao khoán cho AI tự động làm khâu nào?"
3. "Điểm nào ở phương án bạn vừa chọn khiến bạn vẫn cảm thấy lấn cấn, lo lắng hoặc chưa thực sự thoải mái?"

### Timeline 20 phút

| Phút | Việc |
|---|---|
| 0–2 | Chào, câu mở đầu, Context Question |
| 2–14 | A/B/C theo thứ tự xoay vòng, khoảng 4 phút mỗi option (có hướng dẫn trên màn hình, ghi lại thời gian thực tế). Sang option mới thì bấm "Đổi phương án", chọn option, rồi bấm "Bắt đầu lại" để option nào cũng xuất phát từ cùng dữ liệu mẫu (người điều phối làm bước này, không giải thích gì) |
| 14–18 | 3 câu hỏi so sánh |
| 18–20 | Người điều phối hoàn thiện phiếu ghi |
