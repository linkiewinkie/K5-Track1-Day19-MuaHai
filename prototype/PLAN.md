# Implementation plan – Prototype A/B/C (Nhóm Mua Hài, Day 19)

## 0. Mục tiêu và ràng buộc

- Một prototype web cho 3 option A/B/C, để người dùng **dùng thử xem tính năng có ổn không**. Không cần giữ kết quả AI giống hệt nhau giữa các lần dùng.
- Ba option dùng chung khoảng 70%: giao diện, dữ liệu mẫu, **cùng một lần gọi AI**, trang Việc cần làm, cách nhắc việc, cách hoàn thành. Chỉ khác ở **cách kết quả AI được đưa tới người dùng và ai quyết định**.
- **AI thật, không cần API key:** prototype được publish thành **Artifact trên claude.ai**, khai báo hai khả năng:
  - `sample`: trang gửi ghi chú cho Claude, nhận lại JSON. Claude chạy dưới tài khoản của người đang xem. Lần gọi đầu tiên claude.ai hỏi người xem đồng ý.
  - `dictation`: nút micro ghi âm thật và chuyển giọng nói thành chữ (chỉ có trên trình duyệt Chromium và app Claude desktop).
- **Dự phòng khi không có AI:** khi mở bằng file cục bộ, GitHub Pages, hoặc người xem từ chối, `claude.use("sample")` trả về `null`. Lúc đó trang dùng kết quả viết sẵn trong `ai-fallback.js` và hiện dòng nhỏ "Đang dùng kết quả mẫu".
- HTML/CSS/JS thuần, dùng `<script>` thường (không dùng ES module). Không framework, không bước build.
- Trạng thái chỉ lưu trong bộ nhớ trang. Tải lại hoặc bấm "Bắt đầu lại" là về ban đầu. Không dùng `localStorage`.

## 1. Cấu trúc file

```
prototype/
├── index.html          ← trang mở đầu: 3 nút vào A/B/C, ghi thứ tự xoay vòng cho từng tester
├── app.html            ← khung điện thoại + thanh tua giờ; chọn option qua ?opt=a|b|c
├── css/style.css
├── js/
│   ├── data.js         ← danh sách, ghi chú (từng dòng có id)
│   ├── ai.js           ← gọi Claude qua claude.use("sample"), kiểm tra JSON trả về, xử lý lỗi
│   ├── ai-fallback.js  ← kết quả mẫu khi không gọi được Claude
│   ├── state.js        ← trạng thái, đồng hồ giả lập, bộ máy nhắc việc, hoàn tác
│   ├── ui.js           ← component dùng chung: sheet sửa việc, bộ chọn nhắc, thông báo, toast
│   ├── screens.js      ← Trang chủ, Ghi chú, Việc cần làm
│   ├── option-a.js     ← duyệt trong ghi chú (tô vàng)
│   ├── option-b.js     ← duyệt bằng thẻ quẹt
│   ├── option-c.js     ← AI tự thêm và nhắc
│   └── main.js         ← khởi động, gắn option theo ?opt
└── ai/
    └── prompt.md       ← bản đọc được của prompt trong ai.js (khai báo trong ai-support-log)
```

Khi publish Artifact: `app.html` là trang chính, các file `css/` và `js/` đi kèm qua `files`, và `capabilities: {sample: {}, dictation: {}}`.

Mỗi file option chỉ cài các "điểm móc" (hook) mà `main.js` gọi:

| Hook | Gọi khi nào |
|---|---|
| `onStart()` | Mở app (C dùng để nạp sẵn việc và thông báo "Chưa rõ hạn") |
| `onTimeJump(t)` | Người thử bấm tua giờ (B dùng cho tổng kết 21:00, A dùng cho lượt duyệt ghi chú) |
| `decorateNoteLine(line)` | Vẽ từng dòng ghi chú (A tô vàng; B và C vẽ dấu ✓ cho dòng đã thành việc) |
| `renderTasksHeader()` | Phần đầu trang Việc cần làm (C có công tắc AI và mục "Cần bạn xem") |

## 2. Dữ liệu mẫu (`data.js`), dùng chung cho cả 3 option

**Danh sách:** Đồ án PM · Học tập · Cá nhân. Người dùng có thể tạo thêm.

**Giờ giả lập bắt đầu:** Thứ Tư 16:45.

| id | Ghi chú | Danh sách | Nội dung (từng dòng) |
|---|---|---|---|
| n1 | Họp nhóm môn PM · 09:12 | Đồ án PM | l1 Chốt hướng đề tài: app ghi chú · l2 Thu làm phần khảo sát · l3 Nộp báo cáo nhóm trước 17:00 thứ Sáu · l4 Tuần sau mời mentor góp ý |
| n2 | Chụp bảng · 10:30 | Đồ án PM | Ảnh tờ giấy viết tay + chữ đọc được: l1 In tài liệu thuyết trình · l2 Mua giấy A4 |
| n3 | Ghi âm · 14:05 (0:06) | Đồ án PM | Bản chữ: l1 "Mai trước buổi họp, gửi bản prototype cho các bạn xem." |
| n4 | Bài giảng JTBD · 13:00 | Học tập | Nội dung bài học, không có việc nào |
| n5 | Ghi nhanh · 16:40 | Cá nhân | l1 nhớ nộp bc nhóm t6 |
| n6 | SĐT phòng đào tạo · 11:20 | Cá nhân | Số điện thoại, không phải việc |
| n7 | Mật khẩu wifi · 08:05 | Cá nhân | **Ghi chú khoá:** AI không đọc, kết quả tìm kiếm chỉ hiện tiêu đề |

## 3. AI thật qua Claude (`ai.js`)

### 3.1 Một hàm dùng chung cho cả 3 option

`analyzeNotes(notes, now)` gọi `sample.json(...)` **một lần cho cả lô ghi chú** và trả về danh sách việc. A, B, C đều dùng đúng kết quả này. Khác nhau chỉ ở cách đưa kết quả tới người dùng (tô vàng / quẹt thẻ / tự thêm).

- **Gửi đi:** giờ giả lập hiện tại (ví dụ "Thứ Tư 02/12/2026 16:45", để Claude hiểu "mai", "thứ Sáu"), các danh sách, và các ghi chú **không khoá** kèm id từng dòng. Ghi chú khoá không bao giờ được gửi.
- **Yêu cầu trả về** (JSON, mỗi việc một object):
  - `title`: tên việc ngắn
  - `sourceLineIds`: các dòng nguồn; nhiều dòng nghĩa là việc trùng đã được gộp
  - `deadline`: thời điểm ISO hoặc `null`
  - `deadlineStatus`: `exact` (rõ) / `vague` (có dấu hiệu thời gian nhưng thiếu) / `none` (không có)
  - `deadlineQuestion`: câu hỏi lại người dùng khi `vague`, ví dụ "Buổi họp mai lúc mấy giờ?"
  - `reminderBeforeMinutes`: đề xuất nhắc trước hạn, mặc định 120
  - `list`, `listConfident`: danh sách đề xuất và AI có chắc không
  - `confidence`: `high` / `medium` / `low`
- **Quy tắc trong prompt:** chỉ lấy việc mà *người viết ghi chú* phải làm (bỏ việc của người khác như "Thu làm phần khảo sát"); bỏ thông tin thuần (số điện thoại, nội dung bài học); **không tự bịa hạn**, thiếu thì để `vague` hoặc `none`.
- **Kiểm tra kết quả:** bỏ việc có `sourceLineIds` không tồn tại; thiếu trường thì gán giá trị an toàn (hạn `null`, độ tự tin `low`). Mọi chữ do Claude trả về chỉ được gán bằng `textContent`, không chèn vào HTML.
- **Đang chạy:** hiện "AI đang đọc ghi chú…" kèm nút **Dừng** (dùng `AbortController`). Đây là điều khiển Stop của trụ cột Control & Recovery.
- **Lỗi:** `not_granted` thì chuyển sang kết quả mẫu và báo "AI chưa được cấp quyền". `rate_limited` thì báo "AI đang bận, thử lại sau" và không tự gọi lại. Lỗi khác thì dùng kết quả mẫu.
- **Bộ nhớ đệm:** ghi chú nào chưa đổi thì không gửi lại trong cùng phiên.

### 3.2 Gọi AI lúc nào

| Option | Thời điểm gọi |
|---|---|
| A | Khi người dùng mở lượt "Tổng kết hôm nay" (tua tới 21:00) |
| B | Khi người dùng mở lượt "Tổng kết hôm nay" (tua tới 21:00) |
| C | Khi mở app, và **mỗi lần lưu một ghi chú mới**. C tự chạy, người dùng không phải bấm gì |

Ghi chú mới người dùng tự gõ, hoặc tự ghi âm bằng micro, cũng được AI phân tích như ghi chú mẫu.

### 3.3 Kết quả mẫu dự phòng (`ai-fallback.js`)

Dùng khi không gọi được Claude. Đây cũng là kết quả mong đợi để đối chiếu khi Claude trả lời. Vì AI là thật, mỗi lần chạy có thể khác bảng này một chút; người dùng thử chấp nhận điều đó.

| Việc | Nguồn | Hạn | Trạng thái hạn | Nhắc mặc định (B, C) | Danh sách | Độ tự tin |
|---|---|---|---|---|---|---|
| t1 Nộp báo cáo nhóm | n1.l3 + n5.l1 (gộp trùng) | 17:00 thứ Sáu | rõ | trước hạn 2 tiếng → 15:00 *(ca cài sẵn: AI tự chọn)* | Đồ án PM | cao |
| t2 Gửi prototype cho nhóm | n3.l1 | Thứ Năm, "trước buổi họp" | **mơ hồ, cần hỏi** | chưa đặt | Đồ án PM | thấp |
| t3 In tài liệu thuyết trình | n2.l1 | không có | không | không nhắc | Đồ án PM | cao |
| t4 Mua giấy A4 | n2.l2 | không có | không | không nhắc | **Cá nhân?** (ghi chú nằm trong Đồ án PM) | trung bình |

- **AI bỏ qua đúng:** n1.l2 (việc của Thu), n4, n6, n7.
- **n1.l4 "Tuần sau mời mentor góp ý":** không ép kết quả. Claude có thể nhận hoặc bỏ sót. Nếu bỏ sót, người dùng tự thêm qua "+ Thêm việc". Kết quả mẫu dự phòng cố ý bỏ sót dòng này để vẫn có ca kiểm tra đường tự thêm.

## 4. Phần dùng chung (giống nhau ở A/B/C)

### 4.1 Trang chủ
- Ô tìm kiếm: lọc theo tiêu đề và nội dung, ghi chú khoá chỉ khớp theo tiêu đề.
- Dòng "Việc cần làm": số việc đang mở, kèm số đỏ khi có việc cần xử lý.
- "Danh sách": tên và số ghi chú. Bấm vào thì lọc ghi chú theo danh sách.
- "Gần đây": các ghi chú, ghi chú khoá có biểu tượng ổ khoá.
- Góc dưới trái: **tạo danh sách** (ô nhập tên). Góc dưới phải: **soạn ghi chú**.

### 4.2 Màn ghi chú
- Trông như Ghi chú iPhone: tiêu đề, giờ, các dòng chữ.
- Ghi âm hiện dạng thanh hiển thị kèm bản chữ.
- **Nút micro to ở đáy màn ghi chú** (trang chủ không có):
  - Có `dictation`: bấm để ghi âm thật. Chữ hiện dần trong lúc nói (`onPartial`), câu đã chốt được thêm vào ghi chú (`onFinal`). Bấm lần nữa để dừng.
  - Không có `dictation`, hoặc người dùng từ chối: chạy hiệu ứng "đang ghi" 3 giây rồi thêm một bản chữ mẫu cố định, kèm dòng "Bản demo".
- Dòng có việc **đã xong** bị gạch ngang kèm dấu ✓.
- Soạn ghi chú mới: ô nhập văn bản, lưu vào danh sách đang xem. Ghi chú mới được AI phân tích theo mục 3.2.
- Ghi chú khoá: hiện màn "Đã khoá" kèm nút mở khoá giả.

### 4.3 Trang Việc cần làm
- Nút **"+ Thêm việc"** ở đầu trang: đường tự thêm việc khi AI bỏ sót.
- Nhóm theo hạn: **Quá hạn** (nếu có) · Hôm nay · Ngày mai · Thứ Sáu · Chưa có hạn · **Để sau** (chỉ B) · **Đã xong** (thu gọn, có số lượng).
- Mỗi việc có ô tick, tên, dòng "Nhắc 15:00 (trước hạn 2 tiếng)", nhãn danh sách, link "Từ: Họp nhóm môn PM" mở ghi chú gốc.
- Việc không có hạn hiện nút nhỏ "Thêm hạn để được nhắc".
- Bộ lọc theo danh sách.

### 4.4 Component (`ui.js`)
- **Sheet sửa việc:** tên, hạn (ngày và giờ), **nhắc trước hạn** [Đúng hạn][30 phút][2 tiếng][1 ngày][Tự chọn], danh sách. Có Lưu và Xoá.
  - Không có hạn thì phần nhắc bị ẩn và hiện "Thêm hạn để được nhắc".
- **Thông báo (banner trên khung máy):** tiêu đề, nội dung, tối đa 2 nút. Dùng cho lời nhắc ([Nhắc lại sau][Xong]) và cho C ("Chưa rõ hạn" → [Để sau][Chọn hạn]).
- **Toast hoàn tác:** "Đã … · Hoàn tác", tự ẩn sau 5 giây. Áp dụng cho xong, xoá, nhận, quẹt.
- **Thẻ việc:** tên, "Hạn · Nhắc", câu trích từ ghi chú gốc. B dùng để quẹt, C dùng cho mục "Cần bạn xem".

### 4.5 Đồng hồ giả lập và bộ máy nhắc việc (`state.js`)
- Thanh **ngoài khung điện thoại:** "Giờ giả lập: Thứ Tư 16:45" · [Tua tới 21:00 tối nay] · [Tua tới Thứ Sáu 15:00] · [Bắt đầu lại].
- Mỗi lần tua:
  1. Cập nhật giờ.
  2. Gọi `option.onTimeJump(t)`.
  3. Kích hoạt lần lượt các lời nhắc có `hạn − khoảng nhắc ≤ giờ hiện tại` mà chưa nhắc.
- "Nhắc lại sau" cho chọn [30 phút nữa] hoặc [1 tiếng trước hạn], không cho chọn mốc sau hạn.
- Xong một việc thì huỷ lời nhắc chưa tới giờ của việc đó.

### 4.6 Hoàn thành (giống nhau ở A/B/C)
- Ba chỗ đánh dấu xong: nút Xong trên thông báo, ô tick trong danh sách, và kết quả được thể hiện trên ghi chú gốc (dòng bị gạch).
- Sau khi xong: toast Hoàn tác, việc chuyển xuống "Đã xong", số việc ở trang chủ giảm.
- Quá hạn: nhóm "Quá hạn" có [Xong rồi][Dời hạn][Bỏ]. **Ưu tiên thấp**, chỉ dựng nếu còn thời gian.

## 5. Option B – Duyệt bằng thẻ (`option-b.js`)

| Thời điểm | Diễn biến |
|---|---|
| Mở app (16:45) | Việc cần làm trống. Ghi chú hiện như bình thường |
| Tua tới 21:00 | Thông báo "Tổng kết hôm nay · AI tìm thấy 4 việc". Trang chủ hiện "4 mới" |
| Mở tổng kết | Dòng giới hạn: "AI tìm thấy 4 việc. AI có thể bỏ sót, bạn thêm được ở Việc cần làm." Bên dưới là chồng thẻ t1→t4, có bộ đếm "1 / 4" |
| Quẹt / bấm | Kéo thẻ bằng pointer events, quá 100px thì tính. **Phải = Nhận**, **trái = Để sau**. Hai nút lớn [← Để sau][Nhận →] và nút nhỏ [Sửa] |
| Nhận t2 | Hỏi "Buổi họp mai lúc mấy giờ?" rồi tới bộ chọn nhắc trước hạn (mặc định 2 tiếng) |
| Hết thẻ | "Đã nhận X việc · Y việc để sau" → [Xem việc cần làm] |
| Mục Để sau | Mỗi việc có [Sửa][Nhận][Bỏ, không phải việc] |
| Ghi chú | Dòng đã thành việc có dấu ✓ nhỏ |

## 6. Option A – Duyệt trong ghi chú (`option-a.js`)

| Thời điểm | Diễn biến |
|---|---|
| Mở app (16:45) | Việc cần làm trống |
| Tua tới 21:00 | Thông báo "Tổng kết hôm nay · 4 ghi chú có việc". Mở ra là **lượt duyệt lần lượt từng ghi chú** (n1, n2, n3, n5), có "1 / 4" và nút [Ghi chú tiếp] |
| Trong ghi chú | Dòng AI cho là việc được **tô nền vàng** (giống bút dạ quang). Dòng n1.l4 "mời mentor" không được tô (ca bỏ sót) |
| Bấm dòng tô vàng | Khung nhỏ: tên việc (sửa được), hạn đọc từ dòng nếu có, **nhắc trước hạn do người dùng tự chọn** (AI không đề xuất), danh sách = danh sách của ghi chú. Hai nút [Bỏ qua][Tạo việc] |
| Sau khi chọn | Tạo việc thì vệt vàng đổi thành ✓. Bỏ qua thì vệt vàng biến mất |
| n5 "nhớ nộp bc nhóm t6" | Khung báo "Đã có việc tương tự: Nộp báo cáo nhóm" → [Gộp][Vẫn tạo] |
| Dòng không tô | Người dùng vẫn bấm giữ được để tạo việc (đường dự phòng), hoặc dùng "+ Thêm việc" |

## 7. Option C – AI tự thêm và nhắc (`option-c.js`)

| Thời điểm | Diễn biến |
|---|---|
| Mở app (16:45) | AI tự đọc ghi chú (có "AI đang đọc…" và nút Dừng). Xong thì Việc cần làm **tự có các việc rõ hoặc không hạn** (theo kết quả mẫu: t1, t3, t4), gắn nhãn "AI". Lời nhắc tự đặt trước hạn 2 tiếng (t1 → 15:00 thứ Sáu) |
| Mỗi việc `vague` | Thông báo: "Chưa rõ hạn: {tên việc}. {deadlineQuestion}" → [Để sau][**Chọn hạn** (đỏ)]. Trang chủ có số đỏ bằng số việc chưa rõ hạn |
| Lưu ghi chú mới | AI đọc lại ngay ghi chú đó và tự thêm việc mới (nếu có), kèm toast "AI đã thêm 1 việc · Hoàn tác" |
| Trang Việc cần làm | Phần đầu có công tắc **"AI tự động: Bật/Tắt"** · mục **"Cần bạn xem (1)"**: t2 viền đỏ, nút đỏ [Chọn hạn] · cuối trang có "Hoàn tác các việc AI vừa thêm" |
| Chọn hạn t2 | Chọn giờ họp, rồi nhắc trước (mặc định 2 tiếng). Việc hết đỏ, chuyển sang nhóm "Ngày mai" |
| Bấm "Để sau" hoặc bỏ qua | AI **không tự đoán**. Hỏi lại một lần (nếu người thử tua tới sáng hôm sau) |
| Tắt AI tự động | Các việc đã thêm giữ nguyên. Hiện chú thích "AI sẽ không tự thêm việc mới" |
| Ghi chú | Dòng đã thành việc có dấu ✓ nhỏ |

## 8. Sẵn sàng để test

- **`index.html`:** 3 nút "Phương án A/B/C" dẫn tới `app.html?opt=…`, cùng bảng thứ tự xoay vòng (Tester 1: A→B→C · Tester 2: B→C→A · Tester 3: C→A→B).
- **`prototype-link.md`** (ở thư mục gốc repo): link GitHub Pages và phần chú thích cho người điều phối ở từng option (kỳ vọng hành vi, điểm cần quan sát, điều không được giải thích). Phần này không hiện trên trang.
- **Nhật ký thao tác (tuỳ chọn):** mở `app.html?opt=b&log=1` sẽ hiện một khung bên ngoài máy liệt kê thao tác kèm giờ, giúp ghi Feedback Note theo đúng nguyên tắc ghi sự việc trước. Mặc định tắt, tester không thấy.

## 9. Kiểm tra

1. **Hai môi trường chạy:**
   - **Cục bộ, trong browser pane của Claude:** chạy server tĩnh qua `.claude/launch.json` (`python -m http.server 8019` ở thư mục `prototype/`) rồi mở bằng `preview_start`. Ở đây không có `sample`, nên dùng để kiểm tra giao diện và luồng với kết quả mẫu.
   - **Artifact trên claude.ai:** publish rồi mở link (trong browser pane hoặc trình duyệt thường đã đăng nhập claude.ai). Ở đây AI và micro là thật. Kiểm tra: lần gọi đầu có hỏi đồng ý, JSON trả về hiển thị đúng ở cả A/B/C, nút Dừng hoạt động, từ chối quyền thì chuyển sang kết quả mẫu.
   - **Lưu ý cho người dùng thử:** `sample` và `dictation` chạy dưới tài khoản claude.ai của người đang xem, và `dictation` không có cho người ngoài tổ chức. Cách chắc ăn nhất là cho người thử dùng trên máy của nhóm, đã đăng nhập sẵn.
2. **Mỗi option chạy hết luồng mà không ai giải thích:**
   - **B:** trang chủ → tua 21:00 → quẹt hết thẻ (có một lần Sửa, một lần Để sau, một lần Hoàn tác) → chọn hạn cho t2 → tua thứ Sáu 15:00 → bấm Xong trên thông báo → thấy t1 trong "Đã xong" và dòng ghi chú bị gạch.
   - **A:** tua 21:00 → duyệt 4 ghi chú → tự chọn giờ nhắc → tua thứ Sáu 15:00 → bấm Xong.
   - **C:** mở app → xử lý thông báo đỏ → tắt rồi bật lại AI → hoàn tác một việc → tua thứ Sáu 15:00 → bấm Xong.
3. **Ở cả 3:** tự thêm được việc "mời mentor" bị sót qua "+ Thêm việc"; tìm kiếm ra "wifi" (chỉ tiêu đề) và "đào tạo"; "Bắt đầu lại" đưa mọi thứ về ban đầu.
4. **Kích thước:** khung 390×844 trên laptop; xem thử thêm ở cỡ điện thoại.

## 10. Thứ tự dựng và ước lượng

| # | Việc | Ước lượng |
|---|---|---|
| 1 | `data.js` + `ai.js` (prompt, kiểm tra JSON, lỗi, nút Dừng) + `ai-fallback.js` + `ai/prompt.md` | 40 phút |
| 2 | Khung `app.html`, CSS, đồng hồ giả lập, điều hướng giữa các màn, Bắt đầu lại | 30 phút |
| 3 | Ba màn dùng chung (Trang chủ, Ghi chú, Việc cần làm) + tìm kiếm + tạo danh sách | 60 phút |
| 4 | Component: sheet sửa, bộ chọn nhắc trước hạn, thông báo, toast hoàn tác, luồng hoàn thành | 40 phút |
| 5 | Option B | 45 phút |
| 6 | Option A | 30 phút |
| 7 | Option C | 40 phút |
| 8 | `index.html`, `launch.json`, kiểm tra trong browser của Claude | 30 phút |
| 9 | Publish Artifact (khai báo `sample`, `dictation`), thử AI thật; viết `prototype-link.md` | 20 phút |

**Tổng khoảng 5 tiếng rưỡi. Hạn nộp 23:59 ngày 3/12**, nên mục 4.6 phần "Quá hạn" và nhật ký thao tác chỉ làm nếu còn thời gian.

## 11. Ngoài phạm vi vòng này (đưa vào Parking Lot / Still Unproven)

- AI phân loại ghi chú thông tin (liên hệ, tài khoản, kiến thức).
- Gợi ý gộp nội dung trùng giữa các ghi chú.
- AI ở C tự nhận ra việc đã xong.
- Nhờ người khác nhắc (Human Escalation, dựa trên hành vi của P03).
- Câu hỏi chưa trả lời được: người dùng có chịu chuyển sang ghi chú chủ yếu trong app này không.
