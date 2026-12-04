/* Trạng thái, đồng hồ giả lập, bộ máy nhắc việc, hoàn tác. Chỉ lưu trong bộ nhớ trang (không dùng localStorage). */

/* ---------- Tiện ích thời gian ---------- */
window.U = {
  // dấu kết hợp Unicode U+0300..U+036F (dựng bằng mã để file không phụ thuộc bảng mã)
  MARKS: new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g'),
  DAYS: ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
  p2: function (n) { return (n < 10 ? '0' : '') + n; },
  time: function (d) { return U.p2(d.getHours()) + ':' + U.p2(d.getMinutes()); },
  dmy: function (d) { return U.p2(d.getDate()) + '/' + U.p2(d.getMonth() + 1); },
  day: function (d) { return U.DAYS[d.getDay()]; },
  same: function (a, b) { return a.toDateString() === b.toDateString(); },
  /* Hạn gợi ý khi ghi chú không nói hạn: 18:00 hôm nay, hoặc 18:00 mai nếu đã quá 16:00. Luôn có hạn để còn nhắc. */
  defaultDeadline: function (now) {
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0, 0);
    if (now.getHours() >= 16) d.setDate(d.getDate() + 1);
    return d;
  },
  /* Hạn gợi ý khi ghi chú chỉ nói ngày mà thiếu giờ: 09:00 của ngày đó (nếu còn ở tương lai), nếu không thì hạn mặc định. */
  suggestForDate: function (date, now) {
    if (!date) return U.defaultDeadline(now);
    var d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 9, 0, 0, 0);
    return d > now ? d : U.defaultDeadline(now);
  },
  addDays: function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes()); },
  startOfDay: function (d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); },
  dayDiff: function (d, now) { return Math.round((U.startOfDay(d) - U.startOfDay(now)) / 86400000); },
  parseDate: function (v) {
    if (v instanceof Date) return isNaN(v) ? null : new Date(v);
    if (typeof v !== 'string' || !v) return null;
    var m = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    var d = new Date(v);
    return isNaN(d) ? null : d;
  },
  // nhãn ngày tương đối: Hôm nay / Ngày mai / Thứ Sáu 04/12
  relDay: function (d, now) {
    var n = U.dayDiff(d, now);
    if (n === 0) return 'Hôm nay';
    if (n === 1) return 'Ngày mai';
    return U.day(d) + ' ' + U.dmy(d);
  },
  deadlineText: function (d, now) {
    var n = U.dayDiff(d, now);
    var rel = n === 0 ? 'hôm nay' : n === 1 ? 'ngày mai' : U.day(d) + ' ' + U.dmy(d);
    return U.time(d) + ' ' + rel;
  },
  dur: function (m) {
    if (m > 0 && m % 1440 === 0) return (m / 1440) + ' ngày';
    if (m > 0 && m % 60 === 0) return (m / 60) + ' tiếng';
    return m + ' phút';
  },
  remindBeforeText: function (m) { return m === 0 ? 'đúng hạn' : 'trước hạn ' + U.dur(m); },
  toDateInput: function (d) { return d.getFullYear() + '-' + U.p2(d.getMonth() + 1) + '-' + U.p2(d.getDate()); },
  toTimeInput: function (d) { return U.p2(d.getHours()) + ':' + U.p2(d.getMinutes()); },
  fromInputs: function (dateStr, timeStr) {
    var a = (dateStr || '').split('-'), b = (timeStr || '').split(':');
    if (a.length !== 3 || b.length < 2) return null;
    var d = new Date(+a[0], +a[1] - 1, +a[2], +b[0], +b[1]);
    return isNaN(d) ? null : d;
  },
  fold: function (s) {
    return String(s).toLowerCase().normalize('NFD').replace(U.MARKS, '').replace(/đ/g, 'd');
  }
};

/* ---------- Nhật ký thao tác (chỉ hiện khi bật log) ---------- */
window.Log = {
  on: false, items: [], onAdd: null,
  add: function (text) {
    var it = { sim: window.S && S.now ? new Date(S.now) : null, real: new Date(), text: text };
    Log.items.push(it);
    if (Log.onAdd) Log.onAdd(it);
  }
};

/* Router tối giản: Routes.render[name](params) trả về phần tử; Routes.enter[name](params) chạy khi mở màn. */
window.Routes = { render: {}, enter: {} };

window.S = {
  optId: 'b', seeded: false, now: null, notes: [], lists: [], tasks: [], suggestions: [],
  ai: { status: 'idle' }, nav: [], ui: {}, seq: 100, epoch: 0, zoom: 1, aiChain: Promise.resolve(),
  onChange: null,

  changed: function () { if (S.onChange) S.onChange(); },

  /* reset(optId, {keepData}): vào một phương án.
     keepData = true: đổi phương án, giữ ghi chú và danh sách (kể cả ghi chú mới thêm, bản ghi âm).
     Chỉ phần ghi việc (việc đã tạo, đề xuất AI, trạng thái của option) và đồng hồ được làm lại.
     keepData = false (nút "Bắt đầu lại", lần mở đầu tiên): đưa mọi thứ về dữ liệu mẫu. */
  reset: function (optId, opts) {
    var keep = !!(opts && opts.keepData) && S.seeded; // seeded: đã nạp dữ liệu mẫu (kể cả khi người dùng đã xoá hết ghi chú)
    S.epoch++;
    if (S.ai && S.ai.ctl) { try { S.ai.ctl.abort(); } catch (e) {} }
    if (optId) S.optId = optId;
    S.now = new Date(DATA.START);
    if (!keep) {
      S.notes = DATA.notes.map(function (n) {
        var c = Object.assign({}, n);
        c.at = new Date(n.at);
        c.lines = n.lines.map(function (l) { return { id: l.id, text: l.text }; });
        return c;
      });
      S.lists = DATA.lists.map(function (l) { return { id: l.id, name: l.name }; });
      S.seeded = true;
    }
    S.tasks = []; S.suggestions = [];
    S.ai = { status: 'idle' };
    S.ui = { search: '', taskFilter: 'all', doneOpen: false };
    S.nav = [{ name: 'home', params: {} }];
    S.aiChain = Promise.resolve();
    if (!keep) S.seq = 100; // giữ bộ đếm id khi giữ dữ liệu, để id ghi chú mới không trùng
    AI.resetCache();
    Notify.clear(); Toast.hide(); Sheet.close(); Mic.reset();
    // nhật ký giữ trọn buổi thử (cả khi đổi phương án, bấm Bắt đầu lại); chỉ mất khi tải lại trang
    Log.add((keep ? 'Đổi sang phương án ' : 'Bắt đầu phương án ') + S.optId.toUpperCase() + (keep ? ' (giữ ghi chú)' : ''));
    var o = Options.cur();
    if (o.reset) o.reset();
    S.changed();
    if (o.onStart) o.onStart();
  },

  /* ----- điều hướng ----- */
  top: function () { return S.nav[S.nav.length - 1]; },
  go: function (name, params) {
    params = params || {};
    S.nav.push({ name: name, params: params });
    Log.add('Mở màn ' + name + (params.id ? ' (' + params.id + ')' : ''));
    if (Routes.enter[name]) Routes.enter[name](params);
    S.changed();
  },
  back: function () {
    if (S.nav.length > 1) S.nav.pop();
    Log.add('Quay lại');
    S.changed();
  },
  home: function () { S.nav = [{ name: 'home', params: {} }]; S.changed(); },

  /* ----- đồng hồ ----- */
  jumpTo: function (t) {
    if (t <= S.now) return;
    S.now = new Date(t);
    Log.add('Tua giờ tới ' + U.day(t) + ' ' + U.time(t));
    var o = Options.cur();
    if (o.onTimeJump) o.onTimeJump(new Date(t));
    S.checkReminders();
    S.changed();
  },

  /* ----- tra cứu ----- */
  listName: function (id) { for (var i = 0; i < S.lists.length; i++) if (S.lists[i].id === id) return S.lists[i].name; return ''; },
  noteById: function (id) { for (var i = 0; i < S.notes.length; i++) if (S.notes[i].id === id) return S.notes[i]; return null; },
  notesSorted: function () { return S.notes.slice().sort(function (a, b) { return b.at - a.at; }); },
  taskById: function (id) { for (var i = 0; i < S.tasks.length; i++) if (S.tasks[i].id === id) return S.tasks[i]; return null; },
  tasksForLine: function (lineId) {
    return S.tasks.filter(function (t) { return t.source && t.source.lineIds.indexOf(lineId) >= 0; });
  },
  openTaskTitles: function () { return S.tasks.filter(function (t) { return !t.done; }).map(function (t) { return t.title; }); },
  openCount: function () { return S.tasks.filter(function (t) { return !t.done && !t.needsDeadline; }).length; },

  /* ----- việc ----- */
  remindAt: function (t) {
    if (t.snoozeAt) return t.snoozeAt;
    if (t.deadline && t.remindBefore != null) return new Date(t.deadline.getTime() - t.remindBefore * 60000);
    return null;
  },
  // đặt lại trạng thái nhắc sau khi hạn/khoảng nhắc đổi. Mốc nhắc đã qua thì không nhắc.
  resetReminder: function (t) {
    t.snoozeAt = null;
    t.reminded = false;
    var ra = S.remindAt(t);
    if (ra && ra <= S.now) t.reminded = true;
  },
  addTask: function (f) {
    var t = Object.assign({
      id: 'k' + (++S.seq), title: '', deadline: null, remindBefore: null, snoozeAt: null, reminded: false,
      list: 'personal', done: false, doneAt: null, source: null, origin: 'user',
      needsDeadline: false, question: null, hint: null, askedAgain: false, quote: null,
      checklist: false, checked: {}
    }, f);
    S.tasks.push(t);
    S.resetReminder(t);
    Log.add('Tạo việc "' + t.title + '"' + (t.deadline ? ' · hạn ' + U.time(t.deadline) + ' ' + U.day(t.deadline) : ''));
    return t;
  },
  updateTask: function (id, patch) {
    var t = S.taskById(id); if (!t) return null;
    var before = { deadline: t.deadline, remindBefore: t.remindBefore };
    Object.assign(t, patch);
    // người dùng đã xác nhận hoặc đổi hạn thì không còn là hạn gợi ý
    if ('deadline' in patch) t.deadlineDefault = false;
    var dl = before.deadline ? before.deadline.getTime() : null, nd = t.deadline ? t.deadline.getTime() : null;
    if (dl !== nd || before.remindBefore !== t.remindBefore) S.resetReminder(t);
    Log.add('Sửa việc "' + t.title + '"');
    return t;
  },
  /* Việc dạng danh sách (đi chợ): mỗi dòng ghi chú là một mục, tick từng mục. Xong hết các mục thì việc xong. */
  checklistIds: function (t) { return t.checklist && t.source ? t.source.lineIds : []; },
  lineText: function (t, lineId) {
    var n = t.source && S.noteById(t.source.noteId);
    var l = n && n.lines.filter(function (x) { return x.id === lineId; })[0];
    return l ? l.text.replace(/^[-•*–]\s*/, '') : '';
  },
  lineDone: function (t, lineId) { return t.checklist ? !!t.checked[lineId] : t.done; },
  checkedCount: function (t) { return S.checklistIds(t).filter(function (id) { return t.checked[id]; }).length; },
  toggleItem: function (id, lineId) {
    var t = S.taskById(id); if (!t || !t.checklist) return function () {};
    var wasDone = t.done, wasDoneAt = t.doneAt, prev = !!t.checked[lineId];
    t.checked[lineId] = !prev;
    var all = S.checklistIds(t).every(function (x) { return t.checked[x]; });
    if (all && !t.done) { t.done = true; t.doneAt = new Date(S.now); Notify.removeWhere(function (n) { return n.taskId === id; }); }
    else if (!all && t.done) { t.done = false; t.doneAt = null; }
    Log.add((prev ? 'Bỏ tick "' : 'Tick "') + S.lineText(t, lineId) + '" trong "' + t.title + '"');
    S.changed();
    return function () { t.checked[lineId] = prev; t.done = wasDone; t.doneAt = wasDoneAt; S.changed(); };
  },
  completeTask: function (id) {
    var t = S.taskById(id); if (!t || t.done) return function () {};
    var prevChecked = Object.assign({}, t.checked);
    t.done = true; t.doneAt = new Date(S.now);
    if (t.checklist) S.checklistIds(t).forEach(function (x) { t.checked[x] = true; });
    Notify.removeWhere(function (n) { return n.taskId === id; });
    Log.add('Xong việc "' + t.title + '"');
    S.changed();
    return function () { t.done = false; t.doneAt = null; t.checked = prevChecked; Log.add('Hoàn tác xong "' + t.title + '"'); S.changed(); };
  },
  reopenTask: function (id) {
    var t = S.taskById(id); if (t) { t.done = false; t.doneAt = null; if (t.checklist) t.checked = {}; S.changed(); }
  },
  deleteTask: function (id) {
    var i = S.tasks.findIndex(function (t) { return t.id === id; });
    if (i < 0) return function () {};
    var t = S.tasks.splice(i, 1)[0];
    Notify.removeWhere(function (n) { return n.taskId === id; });
    Log.add('Xoá việc "' + t.title + '"');
    S.changed();
    return function () { S.tasks.splice(Math.min(i, S.tasks.length), 0, t); Log.add('Hoàn tác xoá "' + t.title + '"'); S.changed(); };
  },

  /* Xoá tất cả ghi chú (kể cả ghi chú khoá). Các việc đã tạo được giữ. Đề xuất của AI gắn với ghi chú bị xoá theo.
     Trả về hàm Hoàn tác. */
  clearNotes: function () {
    var notes = S.notes, sugs = S.suggestions, cache = AI.getCache();
    if (!notes.length) return function () {};
    // huỷ lần AI đang chạy (nếu có); kết quả muộn của nó bị bỏ qua nhờ epoch
    if (S.ai && S.ai.ctl) { try { S.ai.ctl.abort(); } catch (e) {} }
    S.epoch++; S.ai = { status: 'idle' }; S.aiChain = Promise.resolve();
    S.notes = []; S.suggestions = []; AI.resetCache();
    Notify.removeWhere(function (n) { return n.kind === 'new-note' || n.kind === 'summary'; });
    S.ui.search = '';
    S.nav = [{ name: 'home', params: {} }];
    Log.add('Xoá tất cả ' + notes.length + ' ghi chú');
    S.changed();
    return function () {
      S.notes = notes.concat(S.notes);
      S.suggestions = sugs.concat(S.suggestions);
      AI.setCache(Object.assign({}, cache, AI.getCache()));
      Log.add('Hoàn tác xoá ' + notes.length + ' ghi chú');
      S.changed();
    };
  },

  /* ----- ghi chú ----- */
  addNote: function (o) {
    var id = 'n' + (++S.seq);
    var lines = String(o.text || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean)
      .map(function (t, i) { return { id: id + '.l' + (i + 1), text: t }; });
    var first = lines.length ? lines[0].text : '';
    var note = {
      id: id, title: (o.title || '').trim() || (first.length > 28 ? first.slice(0, 28) + '…' : first) || 'Ghi chú mới',
      at: new Date(S.now), list: o.list || 'personal', kind: 'text', lines: lines
    };
    S.notes.push(note);
    Log.add('Lưu ghi chú "' + note.title + '"');
    return note;
  },
  appendLines: function (noteId, texts) {
    var note = S.noteById(noteId); if (!note) return [];
    var max = 0;
    note.lines.forEach(function (l) { var k = parseInt(l.id.split('.l')[1], 10) || 0; if (k > max) max = k; });
    var added = texts.map(function (t) { max++; return { id: noteId + '.l' + max, text: t }; });
    note.lines = note.lines.concat(added);
    Log.add('Thêm ' + added.length + ' dòng vào "' + note.title + '"');
    return added;
  },

  /* ----- nhắc việc ----- */
  checkReminders: function () {
    var due = [];
    S.tasks.forEach(function (t) {
      if (t.done || t.reminded) return;
      var ra = S.remindAt(t);
      if (ra && ra <= S.now) due.push({ ra: ra, t: t });
    });
    due.sort(function (a, b) { return a.ra - b.ra; });
    due.forEach(function (x) {
      var t = x.t;
      t.reminded = true;
      Notify.push({
        kind: 'reminder', taskId: t.id, title: 'Nhắc việc',
        body: t.title + (t.deadline ? ' · hạn ' + U.deadlineText(t.deadline, S.now) : ''),
        actions: [
          { label: 'Nhắc lại sau', run: function () { UI.snoozeSheet(t); } },
          { label: 'Xong', primary: true, run: function () { var undo = S.completeTask(t.id); Toast.show('Đã xong “' + t.title + '”', undo); } }
        ]
      });
    });
  },
  snooze: function (t, at) {
    t.snoozeAt = at; t.reminded = false;
    Log.add('Nhắc lại "' + t.title + '" lúc ' + U.time(at));
    S.changed();
  },

  /* ----- AI: chạy tuần tự, có Dừng ----- */
  runAI: function (notes, opts) {
    opts = opts || {};
    var epoch = S.epoch;
    // báo "đang chạy" ngay, để màn vẽ lại liền sau đó không hiện kết quả cũ của lần chạy trước
    if (S.ai.status !== 'running') S.ai = { status: 'running', ctl: null, source: null, notice: null };
    var run = async function () {
      if (epoch !== S.epoch) return null;
      var ctl = new AbortController();
      S.ai = { status: 'running', ctl: ctl, source: null, notice: null };
      S.changed();
      Log.add('AI bắt đầu đọc ' + notes.length + ' ghi chú');
      try {
        var r = await AI.analyze({ notes: notes, existing: S.openTaskTitles(), now: new Date(S.now), lists: S.lists, signal: ctl.signal });
        if (epoch !== S.epoch) return null;
        AI.markAnalyzed(notes);
        S.ai = { status: 'done', source: r.source, notice: r.notice };
        S.suggestions = S.suggestions.concat(r.suggestions);
        Log.add('AI trả về ' + r.suggestions.length + ' việc (' + r.source + ')');
        S.changed();
        return r;
      } catch (e) {
        if (epoch !== S.epoch) return null;
        var code = e && e.code;
        S.ai = { status: code === 'cancelled' ? 'cancelled' : code === 'rate_limited' ? 'busy' : 'error' };
        Log.add('AI dừng: ' + (code || 'lỗi'));
        S.changed();
        return null;
      }
    };
    var p = S.aiChain.then(run, run);
    S.aiChain = p.catch(function () {});
    return p;
  },
  /* Phân tích ngay một ghi chú vừa lưu (A và B). Ghi chú mới hoặc chưa được đọc: đọc cả ghi chú.
     Ghi chú đã đọc rồi mà thêm dòng mới: chỉ đọc dòng mới, để không đề xuất lại việc cũ.
     Trả về các đề xuất mới của ghi chú đó, hoặc null nếu không chạy được. */
  analyzeSaved: async function (note, newLines) {
    if (!note || note.locked || !newLines || !newLines.length) return null;
    var lines = AI.wasAnalyzed(note) ? newLines : note.lines;
    var before = S.suggestions.length;
    var r = await S.runAI([Object.assign({}, note, { lines: lines })]);
    if (!r) return null;
    AI.markAnalyzed([note]);
    return S.suggestions.slice(before).filter(function (s) { return s.noteId === note.id; });
  },
  stopAI: function () { if (S.ai && S.ai.ctl && S.ai.status === 'running') S.ai.ctl.abort(); }
};

window.Options = {
  a: null, b: null, c: null,
  cur: function () { return Options[S.optId]; }
};
