/* Kết quả mẫu khi không gọi được Claude (mở bằng file, GitHub Pages, hoặc người xem từ chối).
   Cũng là kết quả mong đợi để đối chiếu khi AI thật trả lời.
   Cố ý bỏ sót n1.l4 "Tuần sau mời mentor góp ý" để còn ca kiểm tra đường tự thêm việc. */
(function () {
  var standard = [
    {
      title: 'Nộp báo cáo nhóm', sourceLineIds: ['n1.l3', 'n5.l1'],
      deadline: '2026-12-04T17:00:00', deadlineStatus: 'exact', deadlineQuestion: null,
      reminderBeforeMinutes: 120, list: 'Đồ án PM', listConfident: true, confidence: 'high'
    },
    {
      title: 'Gửi prototype cho nhóm', sourceLineIds: ['n3.l1'],
      deadline: null, deadlineStatus: 'vague', deadlineHint: 'Thứ Năm, trước buổi họp', deadlineDate: '2026-12-03',
      deadlineQuestion: 'Buổi họp mai lúc mấy giờ?',
      reminderBeforeMinutes: null, list: 'Đồ án PM', listConfident: true, confidence: 'low'
    },
    {
      title: 'In tài liệu thuyết trình', sourceLineIds: ['n2.l1'],
      deadline: null, deadlineStatus: 'none', deadlineQuestion: null,
      reminderBeforeMinutes: null, list: 'Đồ án PM', listConfident: true, confidence: 'high'
    },
    {
      title: 'Mua giấy A4', sourceLineIds: ['n2.l2'],
      deadline: null, deadlineStatus: 'none', deadlineQuestion: null,
      reminderBeforeMinutes: null, list: 'Cá nhân', listConfident: false, confidence: 'medium'
    }
  ];

  var STANDARD_NOTES = { n1: 1, n2: 1, n3: 1, n4: 1, n5: 1, n6: 1, n7: 1 };

  var VERB = /^(nộp|gửi|mua|in\s|đặt|gọi|họp|chuẩn bị|làm|nhớ|đăng ký|liên hệ|hẹn|thanh toán|trả|đi\s|book|email|nhắc|hoàn thành|viết|soạn|ôn|đóng|đưa|mang|lấy|xin|hỏi|kiểm tra|đọc|học)/i;
  var WD = { 'hai': 1, 'ba': 2, 'tư': 3, 'năm': 4, 'sáu': 5, 'bảy': 6, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6 };

  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function parseWhen(text, now) {
    var t = text.toLowerCase();
    var day = null;
    if (/ngày kia/.test(t)) day = 2;
    else if (/\bmai\b|ngày mai/.test(t)) day = 1;
    else if (/hôm nay|tối nay|chiều nay|sáng nay/.test(t)) day = 0;
    else {
      var m = t.match(/(?:thứ|\bt)\s*(hai|ba|tư|năm|sáu|bảy|[2-7])\b/);
      if (m) {
        var target = WD[m[1]];
        day = (target - now.getDay() + 7) % 7;
        if (day === 0) day = 7;
      } else if (/chủ nhật|\bcn\b/.test(t)) {
        day = (7 - now.getDay()) % 7 || 7;
      }
    }
    var hh = null, mm = 0;
    var h = t.match(/(\d{1,2})\s*(?:h|giờ|:)\s*(\d{2})?/);
    if (h) {
      hh = parseInt(h[1], 10); mm = h[2] ? parseInt(h[2], 10) : 0;
      if (hh < 12 && /chiều|tối/.test(t)) hh += 12;
      if (hh > 23) hh = null;
    }
    return { day: day, hh: hh, mm: mm };
  }

  // Danh sách món (đi chợ, đồ cần mang): từ 3 dòng ngắn, có gạch đầu dòng hoặc không có động từ
  function looksLikeList(note) {
    var ls = note.lines;
    if (ls.length < 3) return false;
    return ls.every(function (l) {
      var t = l.text.trim();
      return /^[-•*–]\s*\S/.test(t) || (t.split(/\s+/).length <= 3 && !VERB.test(t));
    });
  }

  function heuristic(note, now) {
    var out = [];
    if (looksLikeList(note)) {
      var items = note.lines.map(function (l) { return l.text.replace(/^[-•*–]\s*/, '').trim(); });
      var t = (note.title || '').replace(/^[-•*–]\s*/, '').trim();
      // tiêu đề ghi chú chính là dòng đầu (ghi chú không đặt tên) thì đặt tên chung theo các món
      var title = t && t !== items[0] ? capital(t) : 'Danh sách: ' + items.slice(0, 3).join(', ') + (items.length > 3 ? '…' : '');
      out.push({
        title: title, sourceLineIds: note.lines.map(function (l) { return l.id; }), checklist: true,
        deadline: null, deadlineStatus: 'none', deadlineQuestion: null, reminderBeforeMinutes: null,
        list: null, noteList: note.list, listConfident: true, confidence: 'medium'
      });
      return out;
    }
    note.lines.forEach(function (line) {
      // bỏ gạch đầu dòng trước khi nhận diện ("- Gọi điện cho mẹ")
      var text = line.text.trim().replace(/^[-•*–]\s*/, '');
      if (!VERB.test(text)) return;
      var title = capital(text.replace(/^nhớ\s+/i, '').replace(/[.。]+$/, ''));
      var w = parseWhen(text, now);
      var item = {
        title: title, sourceLineIds: [line.id], deadline: null, deadlineStatus: 'none', deadlineQuestion: null,
        reminderBeforeMinutes: null, list: null, noteList: note.list, listConfident: true, confidence: 'medium'
      };
      var base = null;
      if (w.day != null) { base = new Date(now.getFullYear(), now.getMonth(), now.getDate() + w.day); }
      if (base && w.hh != null) {
        base.setHours(w.hh, w.mm, 0, 0);
        item.deadline = base.toISOString(); item.localDeadline = base; item.deadlineStatus = 'exact'; item.reminderBeforeMinutes = 120;
      } else if (base) {
        item.deadlineStatus = 'vague'; item.deadlineDate = base; item.deadlineHint = 'Chưa rõ giờ';
        item.deadlineQuestion = 'Việc này cần xong lúc mấy giờ?'; item.confidence = 'low';
      } else if (w.hh != null) {
        var d = new Date(now); d.setHours(w.hh, w.mm, 0, 0);
        if (d <= now) d.setDate(d.getDate() + 1);
        item.localDeadline = d; item.deadlineStatus = 'exact'; item.reminderBeforeMinutes = 120;
      }
      out.push(item);
    });
    return out;
  }

  window.FALLBACK = {
    /* notes: các ghi chú đang được phân tích. Trả về mảng "thô" giống JSON Claude trả về. */
    analyze: function (notes, now) {
      var byId = {}, lineIds = {};
      notes.forEach(function (n) { byId[n.id] = n; n.lines.forEach(function (l) { lineIds[l.id] = 1; }); });
      var out = [];
      standard.forEach(function (s) {
        var ok = s.sourceLineIds.every(function (id) { return lineIds[id]; });
        if (ok) out.push(JSON.parse(JSON.stringify(s)));
      });
      notes.forEach(function (n) {
        if (n.locked) return;
        if (STANDARD_NOTES[n.id]) {
          // dòng người dùng thêm vào ghi chú mẫu (ví dụ bằng micro)
          var extra = n.lines.filter(function (l) { return !DATA.ORIGINAL_IDS[l.id]; });
          if (extra.length) out = out.concat(heuristic({ id: n.id, list: n.list, lines: extra }, now));
          return;
        }
        out = out.concat(heuristic(n, now));
      });
      return out;
    }
  };
})();
