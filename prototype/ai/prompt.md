# Prompt gửi Claude (bản đọc được của `buildPrompt()` trong `js/ai.js`)

Dùng cho ai-support-log. Prompt được dựng lúc chạy; phần trong `{…}` là dữ liệu điền vào. Gọi bằng `sample.json(prompt, {modelTier: "default"})`, **một lần cho cả lô** ghi chú, dùng chung cho A/B/C.

```
Bạn là bộ phận "gom việc" của một app ghi chú trên điện thoại. Đọc các ghi chú bên dưới và tìm những VIỆC mà chính người viết ghi chú phải làm.

Thời điểm hiện tại: {Thứ Tư 02/12/2026 16:45} (giờ Việt Nam).
Các danh sách hiện có: {"Đồ án PM", "Học tập", "Cá nhân"}.

Quy tắc:
1. Chỉ lấy việc của chính người viết ghi chú. Bỏ việc giao cho người khác (ví dụ "Thu làm phần khảo sát" là việc của Thu).
2. Bỏ thông tin thuần: số điện thoại, giờ làm việc, nội dung bài học, kiến thức, quyết định đã chốt.
3. Nếu nhiều dòng (kể cả ở ghi chú khác nhau) nói về cùng một việc thì gộp thành MỘT việc và liệt kê mọi id dòng trong sourceLineIds.
   Ngoại lệ là DANH SÁCH các món cần làm, mua hoặc mang cùng nhau (danh sách đi chợ, đồ cần chuẩn bị, mỗi dòng một món): KHÔNG tách mỗi món thành một việc. Trả về MỘT việc có tên chung (ví dụ "Đi chợ"), liệt kê mọi dòng món trong sourceLineIds và đặt "checklist": true. Chỉ dùng khi có từ 2 món trở lên.
4. Không tự bịa hạn. deadlineStatus là một trong:
   - "exact": hạn rõ ràng, đủ để đặt thời điểm. Điền deadline (ISO 8601, giờ Việt Nam, ví dụ 2026-12-04T17:00:00).
   - "vague": có dấu hiệu thời gian nhưng thiếu thông tin để đặt hạn (ví dụ chỉ nói "trước buổi họp" mà không rõ giờ họp). deadline = null. Điền deadlineHint, deadlineDate (YYYY-MM-DD nếu biết ngày) và deadlineQuestion (một câu hỏi ngắn hỏi lại người dùng).
   - "none": ghi chú không nhắc gì đến thời gian. deadline = null.
   Hiểu "mai", "thứ Sáu", "t6", "tuần sau" dựa trên thời điểm hiện tại ở trên.
5. reminderBeforeMinutes: số phút nhắc trước hạn. Dùng 120 khi deadlineStatus là "exact"; null cho các trường hợp còn lại.
6. list: đúng một tên trong các danh sách hiện có. listConfident = false nếu việc có vẻ thuộc danh sách khác với danh sách của ghi chú.
7. confidence: "high", "medium" hoặc "low".
8. title ngắn gọn (tối đa 8 từ), bắt đầu bằng động từ, viết tiếng Việt có dấu.
9. (chỉ khi có) Các việc này ĐÃ CÓ, không trả lại: {…}.

Chỉ trả về MỘT mảng JSON, không thêm chữ nào khác. Mỗi phần tử có dạng:
{"title": string, "sourceLineIds": string[], "deadline": string|null, "deadlineStatus": "exact"|"vague"|"none", "deadlineHint": string|null, "deadlineDate": string|null, "deadlineQuestion": string|null, "reminderBeforeMinutes": number|null, "list": string, "listConfident": boolean, "confidence": "high"|"medium"|"low", "checklist": boolean}
Nếu không có việc nào, trả về [].

GHI CHÚ:

### {id} · {tiêu đề} · {Thứ} {giờ} · danh sách "{tên}" · {văn bản | chữ đọc được từ ảnh chụp | bản chép lời từ ghi âm}
[{id dòng}] {nội dung dòng}
…
```

## Gửi đi và không gửi đi

- Chỉ gửi ghi chú **không khoá**. Ghi chú khoá (n7) không bao giờ được đưa vào prompt.
- Không gửi tên người dùng, email hay thông tin tài khoản. Chỉ gửi giờ giả lập, tên danh sách và nội dung ghi chú mẫu.

## Kiểm tra kết quả (trong `normalize()`)

- Bỏ việc không có `title`, hoặc có `sourceLineIds` không tồn tại.
- `deadlineStatus` ngoài ba giá trị hợp lệ thì suy ra từ `deadline`; `exact` mà không có hạn hợp lệ thì thành `none`.
- Thiếu trường thì gán giá trị an toàn: hạn `null`, độ tự tin `low`, danh sách lấy theo ghi chú.
- Chữ do Claude trả về chỉ được gán bằng `textContent` (hàm `h()` không dùng `innerHTML`).

## Lỗi

| Mã lỗi | Hành vi |
|---|---|
| `cancelled` | Người dùng bấm Dừng. Không dùng kết quả. |
| `rate_limited` | Báo "AI đang bận, thử lại sau". Không tự gọi lại. |
| `not_granted` | Dùng kết quả mẫu, báo "AI chưa được cấp quyền". |
| khác | Dùng kết quả mẫu. |
