/* Option B: duyệt bằng thẻ quẹt. 21:00 có thông báo tổng kết, người dùng quẹt phải = Nhận, trái = Để sau. */
(function () {
  var st = { summaryShown: false };

  function noteTitles(sg) {
    var seen = [];
    sg.lineIds.forEach(function (id) {
      var n = S.noteById(id.split('.')[0]);
      if (n && seen.indexOf(n.title) < 0) seen.push(n.title);
    });
    return seen;
  }

  // Hạn mà app gợi ý: hạn mặc định (ghi chú không nói hạn) hoặc hạn gợi ý cho hạn mơ hồ
  function suggestedDeadline(sg) { return sg.deadlineDefault ? sg.deadline : sg.deadlineStatus === 'vague' ? sg.deadlineSuggest : null; }
  function isSuggested(sg, deadline) {
    var s = suggestedDeadline(sg);
    return !!(s && deadline && s.getTime() === deadline.getTime());
  }

  function createFrom(sg, over) {
    var t = S.addTask({
      title: over.title || sg.title, deadline: over.deadline, remindBefore: over.remindBefore,
      list: over.list || sg.listId, source: { noteId: sg.noteId, lineIds: sg.lineIds.slice() },
      origin: 'accepted', quote: sg.quote, checklist: !!sg.checklist, checked: {},
      deadlineDefault: isSuggested(sg, over.deadline)
    });
    sg.status = 'accepted'; sg.taskId = t.id;
    return t;
  }
  function undoDecision(sg) {
    if (sg.taskId) {
      var t = S.taskById(sg.taskId);
      if (t) S.tasks.splice(S.tasks.indexOf(t), 1);
      sg.taskId = null;
    }
    sg.status = sg.prev || 'pending';
    S.changed();
  }

  function accept(sg) {
    var prev = sg.status;
    function done(over) {
      sg.prev = prev;
      createFrom(sg, over);
      Toast.show('Đã nhận “' + sg.title + '”', function () { undoDecision(sg); });
      S.changed();
    }
    if (sg.deadlineStatus === 'vague') {
      UI.deadlineSheet({
        sg: sg, question: sg.deadlineQuestion,
        secondaryLabel: 'Nhận với hạn gợi ý ' + U.deadlineText(sg.deadlineSuggest, S.now),
        onSecondary: function () { done({ deadline: sg.deadlineSuggest, remindBefore: DATA.DEFAULT_REMIND }); },
        onSave: function (d) { done({ deadline: d.deadline, remindBefore: d.remindBefore }); },
        onCancel: function () { S.changed(); }
      });
    } else {
      done({ deadline: sg.deadline, remindBefore: sg.deadline ? (sg.remind == null ? DATA.DEFAULT_REMIND : sg.remind) : null });
    }
  }
  function edit(sg) {
    var prev = sg.status;
    UI.taskSheet({
      heading: 'Sửa trước khi nhận', primaryLabel: 'Nhận', source: { noteId: sg.noteId, lineIds: sg.lineIds },
      draft: { title: sg.title, deadline: sg.deadline || sg.deadlineSuggest, remindBefore: (sg.deadline || sg.deadlineSuggest) ? (sg.remind == null ? DATA.DEFAULT_REMIND : sg.remind) : null, list: sg.listId },
      hint: sg.deadlineStatus === 'vague' ? 'AI chưa rõ hạn: ' + (sg.deadlineHint || 'cần hỏi lại') + '. Điền sẵn hạn gợi ý, bạn sửa được.' : (sg.deadlineDefault ? 'Hạn là gợi ý, bạn sửa được.' : null),
      onSave: function (d) {
        sg.prev = prev;
        createFrom(sg, { title: d.title, deadline: d.deadline, remindBefore: d.remindBefore, list: d.list });
        Toast.show('Đã nhận “' + d.title + '”', function () { undoDecision(sg); });
        S.changed();
      },
      onCancel: function () { S.changed(); }
    });
  }
  function later(sg) {
    sg.prev = sg.status; sg.status = 'later';
    Log.add('Để sau "' + sg.title + '"');
    Toast.show('Để sau “' + sg.title + '”', function () { undoDecision(sg); });
    S.changed();
  }
  function dismiss(sg) {
    sg.prev = sg.status; sg.status = 'dismissed';
    Log.add('Bỏ, không phải việc: "' + sg.title + '"');
    Toast.show('Đã bỏ “' + sg.title + '”', function () { undoDecision(sg); });
    S.changed();
  }

  // scope: id ghi chú, khi chỉ duyệt các việc của một ghi chú vừa lưu
  function inScope(s, scope) { return !scope || s.noteId === scope; }
  function pending(scope) { return S.suggestions.filter(function (s) { return s.status === 'pending' && inScope(s, scope); }); }
  function aiDone() { return S.ai.status === 'done'; }
  // đã đọc hết mọi ghi chú (tổng kết 21:00 đã chạy xong)
  function allRead() { return aiDone() && !AI.pending(S.notes).length; }

  // mở tổng kết: đọc các ghi chú chưa được đọc (ghi chú vừa lưu đã được đọc ngay, không đọc lại)
  function start() {
    if (S.ai.status === 'running') return;
    var p = AI.pending(S.notes);
    if (!p.length && S.ai.status === 'done') return;
    S.runAI(p);
  }

  // lưu ghi chú xong thì đọc ngay, không chờ tổng kết 21:00
  async function analyzeNow(note, newLines) {
    var found = await S.analyzeSaved(note, newLines);
    if (!found) return;
    if (!found.length) { Toast.show('AI không thấy việc trong “' + note.title + '”'); return; }
    var n = found.length;
    Notify.push({
      kind: 'new-note', title: 'Ghi chú mới có việc', body: '“' + note.title + '”: AI tìm thấy ' + n + ' việc. Bấm Xem để nhận hoặc để sau.',
      actions: [{ label: 'Xem', primary: true, run: function () { S.go('review-b', { noteId: note.id }); } }]
    });
    S.changed();
  }

  function cardBody(sg) {
    var titles = noteTitles(sg);
    var meta = UI.metaLines(sg);
    return h('div', { class: 'card-in' },
      h('div', { class: 'card-title' }, sg.title),
      h('div', { class: 'card-meta' }, meta.map(function (m, i) { return h('div', { class: i === 0 && sg.deadlineStatus === 'vague' ? 'warn' : '' }, m); })),
      sg.deadlineStatus === 'vague' && sg.deadlineQuestion ? h('div', { class: 'card-ask' }, sg.deadlineQuestion) : null,
      sg.checklist
        ? h('ul', { class: 'card-items' }, sg.lineIds.map(function (id) { return h('li', {}, S.lineText({ source: { noteId: sg.noteId } }, id)); }))
        : h('div', { class: 'card-quote' }, '“' + sg.quote + '”'),
      h('div', { class: 'card-from' }, 'Từ: ' + titles.join(' + ')),
      h('div', { class: 'src-row' }, UI.sourceBtns({ noteId: sg.noteId, lineIds: sg.lineIds })),
      h('div', { class: 'card-tags' },
        h('span', { class: 'lchip' }, S.listName(sg.listId) + (sg.listConfident ? '' : '?')),
        sg.checklist ? h('span', { class: 'tag' }, 'Danh sách ' + sg.lineIds.length + ' mục')
          : sg.lineIds.length > 1 ? h('span', { class: 'tag' }, 'Gộp ' + sg.lineIds.length + ' dòng trùng') : null,
        sg.confidence === 'low' ? h('span', { class: 'tag warn' }, 'AI chưa chắc') : null));
  }

  function topCard(sg) {
    var stampR = h('div', { class: 'stamp r' }, 'NHẬN');
    var stampL = h('div', { class: 'stamp l' }, 'ĐỂ SAU');
    var c = h('div', { class: 'swipe-card top', 'data-id': sg.id }, stampR, stampL, cardBody(sg));
    var sx = 0, dx = 0, drag = false;
    function setX(x) {
      c.style.transform = 'translateX(' + x + 'px) rotate(' + (x / 22) + 'deg)';
      stampR.style.opacity = Math.max(0, Math.min(1, x / 100));
      stampL.style.opacity = Math.max(0, Math.min(1, -x / 100));
    }
    c.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      drag = true; sx = e.clientX; dx = 0;
      try { c.setPointerCapture(e.pointerId); } catch (err) {}
      c.style.transition = 'none';
    });
    c.addEventListener('pointermove', function (e) {
      if (!drag) return;
      dx = (e.clientX - sx) / (S.zoom || 1);
      setX(dx);
    });
    function end() {
      if (!drag) return;
      drag = false;
      c.style.transition = 'transform .18s ease-out';
      if (dx > 100 || dx < -100) Log.add('Quẹt ' + (dx > 0 ? 'phải' : 'trái') + ' thẻ "' + sg.title + '"');
      if (dx > 100) {
        if (sg.deadlineStatus === 'vague') { setX(0); accept(sg); }
        else { setX(420); setTimeout(function () { accept(sg); }, 170); }
      } else if (dx < -100) {
        setX(-420); setTimeout(function () { later(sg); }, 170);
      } else setX(0);
    }
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    return c;
  }

  Routes.enter['review-b'] = function (p) { if (!p || !p.noteId) start(); };
  Routes.render['review-b'] = function (params) {
    var scope = params && params.noteId;
    var root = h('div', { class: 'screen review' });
    var body = h('div', { class: 'body' });
    body.append(h('h1', { class: 'big' }, scope ? 'Ghi chú mới' : 'Tổng kết hôm nay'));
    var strip = UI.aiStrip({ notice: true });
    if (strip) body.append(strip);

    if (scope ? S.suggestions.some(function (s) { return s.noteId === scope; }) : aiDone()) {
      var all = S.suggestions.filter(function (s) { return inScope(s, scope); }), p = pending(scope);
      body.append(h('div', { class: 'limit' }, all.length
        ? 'AI tìm thấy ' + all.length + ' việc. AI có thể bỏ sót, bạn thêm được ở Việc cần làm.'
        : 'AI không tìm thấy việc nào trong ghi chú. Bạn có thể tự thêm ở Việc cần làm.'));
      if (p.length) {
        body.append(h('div', { class: 'counter' }, (all.length - p.length + 1) + ' / ' + all.length));
        var stack = h('div', { class: 'stack' });
        if (p.length > 2) stack.append(h('div', { class: 'swipe-card ghost g2' }));
        if (p.length > 1) stack.append(h('div', { class: 'swipe-card ghost g1' }));
        stack.append(topCard(p[0]));
        body.append(stack,
          h('div', { class: 'swipe-btns' },
            h('button', { type: 'button', class: 'btn big', onclick: function () { later(p[0]); } }, '← Để sau'),
            h('button', { type: 'button', class: 'btn big primary', onclick: function () { accept(p[0]); } }, 'Nhận →')),
          h('button', { type: 'button', class: 'link center', onclick: function () { edit(p[0]); } }, 'Sửa'));
      } else {
        var acc = all.filter(function (s) { return s.status === 'accepted'; }).length;
        var lat = all.filter(function (s) { return s.status === 'later'; }).length;
        body.append(h('div', { class: 'done-box' },
          h('div', { class: 'done-h' }, 'Đã nhận ' + acc + ' việc · ' + lat + ' việc để sau'),
          h('button', { type: 'button', class: 'btn primary', onclick: function () { S.home(); S.go('tasks'); } }, 'Xem việc cần làm')));
      }
    }
    root.append(Screens.nav('Tổng kết'), body);
    return root;
  };

  function laterRow(sg) {
    var titles = noteTitles(sg);
    return h('div', { class: 'trow later' },
      h('div', { class: 'tmain' },
        h('div', { class: 'ttitle static' }, sg.title),
        h('div', { class: 'tmeta' }, UI.metaLines(sg).join(' · ')),
        h('div', { class: 'tsub' }, h('span', { class: 'lchip' }, S.listName(sg.listId) + (sg.listConfident ? '' : '?')),
          UI.sourceBtns({ noteId: sg.noteId, lineIds: sg.lineIds })),
        h('div', { class: 'later-actions' },
          h('button', { type: 'button', class: 'btn sm', onclick: function () { edit(sg); } }, 'Sửa'),
          h('button', { type: 'button', class: 'btn sm primary', onclick: function () { accept(sg); } }, 'Nhận'),
          h('button', { type: 'button', class: 'btn sm', onclick: function () { dismiss(sg); } }, 'Bỏ, không phải việc'))));
  }

  Options.b = {
    id: 'b', defaultRemind: DATA.DEFAULT_REMIND,
    reset: function () { st = { summaryShown: false }; },
    onStart: function () {},
    onNoteSaved: analyzeNow,
    retryAI: start,
    onTimeJump: function (t) {
      if (!st.summaryShown && t >= DATA.TONIGHT) {
        st.summaryShown = true;
        Notify.push({
          kind: 'summary', title: 'Tổng kết hôm nay', body: 'Xem các việc AI tìm được từ ghi chú hôm nay.',
          actions: [{ label: 'Xem', primary: true, run: function () { S.go('review-b'); } }]
        });
      }
    },
    decorateNoteLine: function () { return null; },
    homeAttention: function () { return st.summaryShown && allRead() ? pending().length : 0; },
    renderHomeExtra: function () {
      if (!st.summaryShown || (allRead() && !pending().length)) return null;
      var n = allRead() ? pending().length : 0;
      return h('button', { type: 'button', class: 'card-cta', onclick: function () { S.go('review-b'); } },
        h('div', {}, h('div', { class: 'cta-h' }, 'Tổng kết hôm nay'),
          h('div', { class: 'cta-s' }, allRead() ? n + ' việc chờ bạn xem' : 'Xem các việc AI tìm được')),
        h('span', { class: 'btn sm primary' }, 'Xem'));
    },
    renderTasksHeader: function () { return null; },
    renderTasksExtra: function () {
      var l = S.suggestions.filter(function (s) { return s.status === 'later'; });
      if (!l.length) return null;
      return h('div', {}, h('div', { class: 'sec-h' }, 'Để sau'), h('div', { class: 'group tasks-g' }, l.map(laterRow)));
    }
  };
})();
