/* Gọi Claude qua claude.use("sample"). Một hàm dùng chung cho A, B, C: analyze().
   - Gửi cả lô ghi chú KHÔNG khoá trong một lần gọi. Ghi chú khoá không bao giờ rời trang.
   - Kiểm tra JSON trả về trước khi dùng. Chữ do Claude trả về chỉ được gán bằng textContent (h() không dùng innerHTML).
   - Không có Claude (mở file, GitHub Pages, người xem từ chối) thì dùng ai-fallback.js. */
window.AI = (function () {
  var samplePromise = null;
  var analyzed = {}; // id ghi chú -> chữ ký nội dung đã phân tích trong phiên này

  function getSample() {
    if (!samplePromise) {
      samplePromise = (async function () {
        try {
          if (!window.claude || typeof window.claude.use !== 'function') return null;
          return await window.claude.use('sample');
        } catch (e) { return null; }
      })();
    }
    return samplePromise;
  }

  function sig(n) { return n.lines.map(function (l) { return l.id + ':' + l.text; }).join('\n'); }

  function pending(notes) {
    return notes.filter(function (n) { return !n.locked && analyzed[n.id] !== sig(n); });
  }
  function markAnalyzed(notes) {
    notes.forEach(function (n) { if (!n.locked) analyzed[n.id] = sig(n); });
  }
  function resetCache() { analyzed = {}; }
  function getCache() { return Object.assign({}, analyzed); }
  function setCache(c) { analyzed = Object.assign({}, c); }
  function wasAnalyzed(n) { return analyzed[n.id] !== undefined; }

  function kindLabel(n) {
    if (n.kind === 'photo') return 'chữ đọc được từ ảnh chụp';
    if (n.kind === 'audio') return 'bản chép lời từ ghi âm';
    return 'văn bản';
  }

  function buildPrompt(notes, existing, now, lists) {
    var names = lists.map(function (l) { return '"' + l.name + '"'; }).join(', ');
    var out = [];
    out.push('Bạn là bộ phận "gom việc" của một app ghi chú trên điện thoại. Đọc các ghi chú bên dưới và tìm những VIỆC mà chính người viết ghi chú phải làm.');
    out.push('');
    out.push('Thời điểm hiện tại: ' + U.day(now) + ' ' + U.dmy(now) + '/' + now.getFullYear() + ' ' + U.time(now) + ' (giờ Việt Nam).');
    out.push('Các danh sách hiện có: ' + names + '.');
    out.push('');
    out.push('Quy tắc:');
    out.push('1. Chỉ lấy việc của chính người viết ghi chú. Bỏ việc giao cho người khác (ví dụ "Thu làm phần khảo sát" là việc của Thu).');
    out.push('2. Bỏ thông tin thuần: số điện thoại, giờ làm việc, nội dung bài học, kiến thức, quyết định đã chốt.');
    out.push('3. Nếu nhiều dòng (kể cả ở ghi chú khác nhau) nói về cùng một việc thì gộp thành MỘT việc và liệt kê mọi id dòng trong sourceLineIds.');
    out.push('   Ngoại lệ là DANH SÁCH các món cần làm, mua hoặc mang cùng nhau (ví dụ danh sách đi chợ, đồ cần chuẩn bị, mỗi dòng một món): KHÔNG tách mỗi món thành một việc. Trả về MỘT việc có tên chung (ví dụ "Đi chợ"), liệt kê mọi dòng món trong sourceLineIds và đặt "checklist": true. Chỉ dùng khi có từ 2 món trở lên. Các việc độc lập nhau thì vẫn tách riêng, "checklist": false.');
    out.push('4. Không tự bịa hạn. deadlineStatus là một trong:');
    out.push('   - "exact": hạn rõ ràng, đủ để đặt thời điểm. Điền deadline (ISO 8601, giờ Việt Nam, ví dụ 2026-12-04T17:00:00).');
    out.push('   - "vague": có dấu hiệu thời gian nhưng thiếu thông tin để đặt hạn (ví dụ chỉ nói "trước buổi họp" mà không rõ giờ họp). deadline = null. Điền deadlineHint (cụm ngắn trích ý của ghi chú), deadlineDate (YYYY-MM-DD nếu biết ngày) và deadlineQuestion (một câu hỏi ngắn hỏi lại người dùng).');
    out.push('   - "none": ghi chú không nhắc gì đến thời gian. deadline = null.');
    out.push('   Hiểu "mai", "thứ Sáu", "t6", "tuần sau" dựa trên thời điểm hiện tại ở trên.');
    out.push('5. reminderBeforeMinutes: số phút nhắc trước hạn. Dùng 120 khi deadlineStatus là "exact"; null cho các trường hợp còn lại. Với "none", cứ trả "none": app tự gợi ý hạn mặc định.');
    out.push('6. list: đúng một tên trong các danh sách hiện có. listConfident = false nếu việc có vẻ thuộc danh sách khác với danh sách của ghi chú.');
    out.push('7. confidence: "high", "medium" hoặc "low".');
    out.push('8. title ngắn gọn (tối đa 8 từ), bắt đầu bằng động từ, viết tiếng Việt có dấu.');
    if (existing && existing.length) {
      out.push('9. Các việc này ĐÃ CÓ, không trả lại: ' + existing.map(function (t) { return '"' + t + '"'; }).join('; ') + '.');
    }
    out.push('');
    out.push('Chỉ trả về MỘT mảng JSON, không thêm chữ nào khác. Mỗi phần tử có dạng:');
    out.push('{"title": string, "sourceLineIds": string[], "deadline": string|null, "deadlineStatus": "exact"|"vague"|"none", "deadlineHint": string|null, "deadlineDate": string|null, "deadlineQuestion": string|null, "reminderBeforeMinutes": number|null, "list": string, "listConfident": boolean, "confidence": "high"|"medium"|"low", "checklist": boolean}');
    out.push('Nếu không có việc nào, trả về [].');
    out.push('');
    out.push('GHI CHÚ:');
    notes.forEach(function (n) {
      out.push('');
      out.push('### ' + n.id + ' · ' + n.title + ' · ' + U.day(n.at) + ' ' + U.time(n.at) + ' · danh sách "' + listName(lists, n.list) + '" · ' + kindLabel(n));
      n.lines.forEach(function (l) { out.push('[' + l.id + '] ' + l.text); });
    });
    return out.join('\n');
  }

  function listName(lists, id) {
    for (var i = 0; i < lists.length; i++) if (lists[i].id === id) return lists[i].name;
    return '';
  }

  var seq = 0;

  /* Chuẩn hoá và kiểm tra một mảng "thô". Việc không hợp lệ bị bỏ, trường thiếu được gán giá trị an toàn. */
  function normalize(raw, notes, lists, now) {
    if (raw && !Array.isArray(raw)) raw = raw.tasks || raw.items || raw.suggestions || [];
    if (!Array.isArray(raw)) return [];
    var lineIndex = {};
    notes.forEach(function (n) {
      if (n.locked) return;
      n.lines.forEach(function (l) { lineIndex[l.id] = { note: n, line: l }; });
    });
    var out = [];
    raw.forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      var title = typeof r.title === 'string' ? r.title.trim().slice(0, 120) : '';
      if (!title) return;
      var ids = Array.isArray(r.sourceLineIds) ? r.sourceLineIds.filter(function (id) { return typeof id === 'string' && lineIndex[id]; }) : [];
      ids = ids.filter(function (id, i) { return ids.indexOf(id) === i; });
      if (!ids.length) return;
      var first = lineIndex[ids[0]];
      var deadline = U.parseDate(r.deadline) || U.parseDate(r.localDeadline);
      var status = r.deadlineStatus;
      if (status !== 'exact' && status !== 'vague' && status !== 'none') status = deadline ? 'exact' : 'none';
      if (status === 'exact' && !deadline) status = 'none';
      if (status !== 'exact') deadline = null;
      var isList = r.checklist === true && ids.length >= 2;
      // Việc nào cũng phải có hạn để còn nhắc. Ghi chú không nói hạn thì app gợi ý sẵn một hạn hợp lý (người dùng sửa được).
      // Hạn mơ hồ vẫn hỏi lại, nhưng có sẵn hạn gợi ý (deadlineSuggest) để người dùng nhận nhanh.
      var deadlineDefault = false;
      var forceRemind = false;
      if (status === 'none') {
        deadline = U.defaultDeadline(now); status = 'exact'; deadlineDefault = true; forceRemind = true;
      }
      var question = typeof r.deadlineQuestion === 'string' && r.deadlineQuestion.trim() ? r.deadlineQuestion.trim().slice(0, 160) : null;
      if (status === 'vague' && !question) question = 'Hạn của việc này là khi nào?';
      var hint = typeof r.deadlineHint === 'string' && r.deadlineHint.trim() ? r.deadlineHint.trim().slice(0, 120) : null;
      var hintDate = U.parseDate(r.deadlineDate);
      var remind = typeof r.reminderBeforeMinutes === 'number' && r.reminderBeforeMinutes >= 0 && isFinite(r.reminderBeforeMinutes) ? Math.round(r.reminderBeforeMinutes) : null;
      if (deadline && (remind == null || forceRemind)) remind = DATA.DEFAULT_REMIND;
      if (!deadline) remind = null;
      var suggest = status === 'vague' ? U.suggestForDate(hintDate, now) : null;
      var listId = null;
      if (typeof r.list === 'string') {
        var want = r.list.trim().toLowerCase();
        lists.forEach(function (l) { if (l.name.toLowerCase() === want) listId = l.id; });
      } else if (r.noteList) { listId = r.noteList; }
      var listConfident = r.listConfident !== false;
      if (!listId) { listId = first.note.list; listConfident = true; }
      var conf = r.confidence === 'high' || r.confidence === 'medium' || r.confidence === 'low' ? r.confidence : 'low';
      out.push({
        id: 'sg' + (++seq), title: title, lineIds: ids, noteId: first.note.id,
        quote: first.line.text,
        deadline: deadline, deadlineStatus: status, deadlineQuestion: question,
        deadlineHint: hint, deadlineDate: hintDate, deadlineSuggest: suggest,
        remind: remind, listId: listId, listConfident: listConfident, confidence: conf,
        checklist: isList, deadlineDefault: deadlineDefault,
        status: 'pending'
      });
    });
    return out;
  }

  function fromFallback(notes, lists, now, notice) {
    var raw = FALLBACK.analyze(notes.filter(function (n) { return !n.locked; }), now);
    return { suggestions: normalize(raw, notes, lists, now), source: 'fallback', notice: notice || 'Đang dùng kết quả mẫu' };
  }

  /* opts: {notes, existing:[tên việc đã có], now, lists, signal}
     Resolve {suggestions, source:'ai'|'fallback', notice}. Reject {code:'cancelled'|'rate_limited'}. */
  async function analyze(opts) {
    var notes = opts.notes.filter(function (n) { return !n.locked; });
    if (!notes.length) return { suggestions: [], source: 'none', notice: null };
    var sample = await getSample();
    if (opts.signal && opts.signal.aborted) throw { code: 'cancelled' };
    if (!sample || typeof sample.json !== 'function') return fromFallback(notes, opts.lists, opts.now, 'Đang dùng kết quả mẫu');
    var prompt = buildPrompt(notes, opts.existing, opts.now, opts.lists);
    try {
      var raw = await sample.json(prompt, { signal: opts.signal, modelTier: 'default' });
      return { suggestions: normalize(raw, notes, opts.lists, opts.now), source: 'ai', notice: null };
    } catch (e) {
      var code = e && e.code;
      if (code === 'cancelled') throw { code: 'cancelled' };
      if (code === 'rate_limited') throw { code: 'rate_limited' };
      if (code === 'not_granted') return fromFallback(notes, opts.lists, opts.now, 'AI chưa được cấp quyền. Đang dùng kết quả mẫu');
      return fromFallback(notes, opts.lists, opts.now, 'Không gọi được AI. Đang dùng kết quả mẫu');
    }
  }

  return { analyze: analyze, pending: pending, markAnalyzed: markAnalyzed, resetCache: resetCache, getCache: getCache, setCache: setCache, wasAnalyzed: wasAnalyzed, getSample: getSample, buildPrompt: buildPrompt, normalize: normalize };
})();
