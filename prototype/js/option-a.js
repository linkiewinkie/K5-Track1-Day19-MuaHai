/* Option A: duyệt ngay trong ghi chú. Dòng AI cho là việc được tô vàng; người dùng bấm vào để tạo việc.
   Nhắc trước hạn do người dùng tự chọn (AI không đề xuất). */
(function () {
  var st;
  function fresh() { return { summaryShown: false, queue: null, idx: 0, lineState: {}, reviewDone: false }; }
  st = fresh();

  function aiDone() { return S.ai.status === 'done'; }

  // mở tổng kết: đọc các ghi chú chưa được đọc (ghi chú vừa lưu đã được đọc ngay, không đọc lại)
  function start() {
    if (S.ai.status === 'running') return;
    var p = AI.pending(S.notes);
    if (!p.length && S.ai.status === 'done') return;
    st.queue = null;
    S.runAI(p);
  }

  // lưu ghi chú xong thì đọc ngay, không chờ tổng kết 21:00
  function onSaved(note, newLines) {
    analyzeNow(note, newLines);
  }
  async function analyzeNow(note, newLines) {
    var found = await S.analyzeSaved(note, newLines);
    if (!found) return;
    st.queue = null;
    var top = S.top();
    var viewing = top.name === 'note' && top.params.id === note.id;
    if (!found.length) { if (!viewing) Toast.show('AI không thấy việc trong “' + note.title + '”'); return; }
    var n = found.length;
    if (viewing) { Toast.show('AI tô vàng ' + n + ' việc trong ghi chú này'); S.changed(); return; }
    Notify.push({
      kind: 'new-note', title: 'Ghi chú mới có việc', body: '“' + note.title + '”: AI tô vàng ' + n + ' việc. Bấm Xem để tạo việc.',
      actions: [{ label: 'Xem', primary: true, run: function () { S.go('note', { id: note.id }); } }]
    });
    S.changed();
  }

  function sgForLine(lineId) {
    for (var i = 0; i < S.suggestions.length; i++) {
      var s = S.suggestions[i];
      if (s.status === 'pending' && s.lineIds.indexOf(lineId) >= 0) return s;
    }
    return null;
  }
  function isHl(lineId) {
    return !st.lineState[lineId] && !S.tasksForLine(lineId).length && !!sgForLine(lineId);
  }

  function computeQueue() {
    var out = [];
    S.notes.forEach(function (n) {
      if (n.locked) return;
      if (n.lines.some(function (l) { return isHl(l.id); })) out.push(n.id);
    });
    return out;
  }

  /* Bấm vào dòng chưa có việc: hiện nút "Thêm lời nhắc" (đường cho dòng AI không nhận ra) */
  function addPanel(line, note) {
    return h('div', { class: 'line-panel' },
      h('div', { class: 'lp-note' }, 'AI chưa nhận dòng này là việc.'),
      h('button', { type: 'button', class: 'btn sm primary', onclick: function () { openManual(line, note); } }, UI.icon('plus', 14), 'Thêm lời nhắc'));
  }
  /* Bấm vào dòng đã có việc: hiện lời nhắc hiện tại và nút Sửa */
  function taskPanel(line) {
    var box = h('div', { class: 'line-panel' });
    S.tasksForLine(line.id).forEach(function (t) {
      var rt = UI.remindText(t);
      box.append(h('div', { class: 'lp-task' },
        h('div', { class: 'lp-main' },
          h('div', { class: 'lp-title' }, t.title),
          h('div', { class: 'lp-meta' }, t.deadline ? 'Hạn ' + U.deadlineText(t.deadline, S.now) : 'Chưa có hạn'),
          h('div', { class: 'lp-meta' + (!t.done && !rt ? ' none' : '') }, t.done ? 'Đã xong' : (rt || 'Chưa có lời nhắc'))),
        h('button', { type: 'button', class: 'btn sm', onclick: function () { Screens.openEdit(t); } }, UI.icon('pencil', 14), 'Sửa')));
    });
    return box;
  }

  // Danh sách (đi chợ): một lần tạo cho cả các dòng của danh sách
  function groupIds(note, line, sg) {
    if (sg && sg.checklist) {
      var ids = sg.lineIds.filter(function (id) { return note.lines.some(function (l) { return l.id === id; }); });
      if (ids.indexOf(line.id) >= 0) return ids;
    }
    return [line.id];
  }

  // Hạn mà app gợi ý cho đề xuất: hạn mặc định (ghi chú không nói hạn) hoặc hạn gợi ý cho hạn mơ hồ
  function suggestedDeadline(sg) {
    if (!sg) return null;
    if (sg.deadlineDefault) return sg.deadline;
    return sg.deadlineStatus === 'vague' ? sg.deadlineSuggest : null;
  }
  function isSuggested(sg, deadline) {
    var s = suggestedDeadline(sg);
    return !!(s && deadline && s.getTime() === deadline.getTime());
  }

  function createTask(note, line, d, sg) {
    st.picked = null;
    var ids = groupIds(note, line, sg);
    var list = ids.length > 1;
    var t = S.addTask({
      title: d.title, deadline: d.deadline, remindBefore: d.remindBefore, list: d.list || note.list,
      source: { noteId: note.id, lineIds: ids }, origin: 'accepted', quote: line.text,
      checklist: list, checked: {},
      deadlineDefault: isSuggested(sg, d.deadline)
    });
    ids.forEach(function (id) { st.lineState[id] = 'created'; });
    Toast.show('Đã tạo việc “' + t.title + '”' + (list ? ' với ' + ids.length + ' mục' : ''), function () {
      var i = S.tasks.indexOf(t); if (i >= 0) S.tasks.splice(i, 1);
      ids.forEach(function (id) { delete st.lineState[id]; });
      S.changed();
    });
    S.changed();
  }

  function skip(line, note, sg) {
    var ids = groupIds(note, line, sg);
    ids.forEach(function (id) { st.lineState[id] = 'skipped'; });
    Log.add('Bỏ qua ' + (ids.length > 1 ? ids.length + ' dòng' : 'dòng ' + line.id));
    Toast.show('Đã bỏ qua', function () { ids.forEach(function (id) { delete st.lineState[id]; }); S.changed(); });
    S.changed();
  }

  function openLine(line, note, sg) {
    var group = groupIds(note, line, sg);
    function create() {
      var hint = sg.deadlineStatus === 'vague' ? 'Dòng ghi: “' + line.text + '”' + (sg.deadlineQuestion ? ' · ' + sg.deadlineQuestion : '') : null;
      if (group.length > 1) hint = 'Danh sách ' + group.length + ' mục, lưu thành một việc: ' + group.map(function (id) { return S.lineText({ checklist: true, source: { noteId: note.id, lineIds: group } }, id); }).join(', ');
      if (suggestedDeadline(sg)) hint = (hint ? hint + '. ' : '') + 'Hạn là gợi ý, bạn sửa được.';
      var dl = sg.deadlineStatus === 'exact' ? sg.deadline : sg.deadlineSuggest;
      UI.taskSheet({
        heading: group.length > 1 ? 'Tạo việc từ danh sách' : 'Tạo việc', primaryLabel: 'Tạo việc', secondaryLabel: 'Bỏ qua',
        draft: { title: sg.title, deadline: dl, remindBefore: dl ? (sg.remind == null ? DATA.DEFAULT_REMIND : sg.remind) : null, list: note.list },
        hint: hint,
        onSecondary: function () { skip(line, note, sg); },
        onSave: function (d) { createTask(note, line, d, sg); }
      });
    }
    var other = null;
    if (group.length < 2) sg.lineIds.forEach(function (id) { if (!other && id !== line.id) other = S.tasksForLine(id)[0] || null; });
    if (other) {
      UI.confirmSheet({
        title: 'Đã có việc tương tự', body: '“' + other.title + '”',
        actions: [
          { label: 'Gộp', run: function () {
            other.source.lineIds.push(line.id);
            Toast.show('Đã gộp vào “' + other.title + '”', function () {
              var i = other.source.lineIds.indexOf(line.id); if (i >= 0) other.source.lineIds.splice(i, 1);
              S.changed();
            });
            S.changed();
          } },
          { label: 'Vẫn tạo', primary: true, run: create }
        ]
      });
    } else create();
  }

  function openManual(line, note) {
    var dl = U.defaultDeadline(S.now);
    UI.taskSheet({
      heading: 'Thêm lời nhắc', primaryLabel: 'Thêm lời nhắc', hint: 'Chưa có hạn trong ghi chú nên điền sẵn hạn gợi ý, bạn sửa được.',
      draft: { title: line.text.replace(/[.。]+$/, ''), deadline: dl, remindBefore: DATA.DEFAULT_REMIND, list: note.list },
      onSave: function (d) { createTask(note, line, d, { deadlineDefault: true, deadline: dl }); }
    });
  }

  Routes.enter['review-a'] = function () { start(); };
  Routes.render['review-a'] = function () {
    var root = h('div', { class: 'screen review' });
    var body = h('div', { class: 'body' });
    var foot = null;
    var strip = UI.aiStrip({ notice: true });
    if (strip) body.append(strip);

    if (aiDone()) {
      if (!st.queue) { st.queue = computeQueue(); st.idx = 0; }
      // ghi chú có thể đã bị xoá sau khi hàng đợi được lập
      st.queue = st.queue.filter(function (id) { return !!S.noteById(id); });
      if (st.idx >= st.queue.length) st.idx = Math.max(0, st.queue.length - 1);
      if (!st.queue.length) {
        body.append(h('h1', { class: 'big' }, 'Tổng kết hôm nay'),
          h('div', { class: 'limit' }, 'AI không thấy ghi chú nào có việc. Bạn có thể tự thêm ở Việc cần làm.'),
          h('div', { class: 'done-box' }, h('button', { type: 'button', class: 'btn primary', onclick: function () { st.reviewDone = true; S.home(); S.go('tasks'); } }, 'Xem việc cần làm')));
      } else {
        var note = S.noteById(st.queue[st.idx]);
        var last = st.idx >= st.queue.length - 1;
        h.append(body, [h('div', { class: 'counter left' }, (st.idx + 1) + ' / ' + st.queue.length),
          h('h1', { class: 'note-title' }, note.title),
          h('div', { class: 'note-meta' }, U.day(note.at) + ' ' + U.dmy(note.at) + ' lúc ' + U.time(note.at) + ' · ' + S.listName(note.list)),
          Screens.noteMedia(note), Screens.noteBody(note), h('div', { class: 'pad-bottom mic-pad' })]);
        foot = h('div', { class: 'review-foot' },
          h('button', {
            type: 'button', class: 'btn primary wide', onclick: function () {
              if (last) { st.reviewDone = true; Toast.show('Xong tổng kết hôm nay'); S.home(); S.go('tasks'); }
              else { st.idx++; Log.add('Ghi chú tiếp'); S.changed(); }
            }
          }, last ? 'Xong' : 'Ghi chú tiếp'));
      }
    }
    root.append(Screens.nav('Tổng kết'), body);
    if (foot) root.append(foot);
    return root;
  };

  Options.a = {
    id: 'a', defaultRemind: DATA.DEFAULT_REMIND,
    reset: function () { st = fresh(); },
    onStart: function () {},
    onNoteSaved: onSaved,
    retryAI: start,
    onTimeJump: function (t) {
      if (!st.summaryShown && t >= DATA.TONIGHT) {
        st.summaryShown = true;
        Notify.push({
          kind: 'summary', title: 'Tổng kết hôm nay', body: 'Có ghi chú có việc cần xem.',
          actions: [{ label: 'Xem', primary: true, run: function () { S.go('review-a'); } }]
        });
      }
    },
    decorateNoteLine: function (line, ctx) {
      var picked = st.picked === line.id;
      function toggle() { st.picked = picked ? null : line.id; S.changed(); }
      if (ctx.linked) return { cls: 'has-task' + (picked ? ' picked' : ''), onTap: toggle, after: picked ? taskPanel(line) : null };
      if (isHl(line.id)) return { cls: 'hl', onTap: function () { openLine(line, ctx.note, sgForLine(line.id)); } };
      return {
        cls: picked ? 'picked' : '', onTap: toggle,
        onHold: function () { openManual(line, ctx.note); },
        after: picked ? addPanel(line, ctx.note) : null
      };
    },
    homeAttention: function () {
      if (!st.summaryShown || st.reviewDone || !aiDone() || !st.queue) return 0;
      return st.queue.length - st.idx;
    },
    renderHomeExtra: function () {
      if (!st.summaryShown || st.reviewDone) return null;
      var n = aiDone() && st.queue ? st.queue.length - st.idx : 0;
      return h('button', { type: 'button', class: 'card-cta', onclick: function () { S.go('review-a'); } },
        h('div', {}, h('div', { class: 'cta-h' }, 'Tổng kết hôm nay'),
          h('div', { class: 'cta-s' }, n ? n + ' ghi chú có việc' : 'Xem lại các ghi chú có việc')),
        h('span', { class: 'btn sm primary' }, 'Xem'));
    },
    renderTasksHeader: function () { return null; },
    renderTasksExtra: function () { return null; }
  };
})();
