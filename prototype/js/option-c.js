/* Option C: AI tự thêm và nhắc. Việc rõ hạn hoặc không hạn được thêm thẳng vào Việc cần làm;
   việc mơ hồ nằm ở "Cần bạn xem" kèm thông báo hỏi lại. AI không tự đoán hạn. */
(function () {
  var st;
  function fresh() { return { auto: true, lastBatch: [], reasked: false }; }
  st = fresh();

  function needsReview() { return S.tasks.filter(function (t) { return t.needsDeadline && !t.done; }); }

  function askDeadline(t) {
    Notify.removeWhere(function (n) { return n.kind === 'vague' && n.taskId === t.id; });
    Notify.push({
      kind: 'vague', taskId: t.id, urgent: true,
      title: 'Chưa rõ hạn: ' + t.title, body: t.question || 'Hạn của việc này là khi nào?',
      actions: [
        { label: 'Để sau', run: function () { Log.add('Để sau, AI không tự đoán hạn cho "' + t.title + '"'); } },
        { label: 'Chọn hạn', primary: true, danger: true, run: function () { chooseDeadline(t); } }
      ]
    });
  }

  function chooseDeadline(t) {
    UI.deadlineSheet({
      task: t, question: t.question || 'Hạn của việc này là khi nào?',
      onSave: function (d) {
        S.updateTask(t.id, { deadline: d.deadline, remindBefore: d.remindBefore, needsDeadline: false });
        Toast.show('Đã đặt hạn cho “' + t.title + '”');
        S.changed();
      }
    });
  }

  /* Phân tích rồi tự thêm. notes: ghi chú đưa cho AI. announce: báo toast kèm Hoàn tác. */
  async function ingest(notes, announce) {
    var r = await S.runAI(notes);
    if (!r) return null;
    var batch = [], vague = [];
    r.suggestions.forEach(function (sg) {
      var isVague = sg.deadlineStatus === 'vague';
      var t = S.addTask({
        // việc mơ hồ vẫn có hạn tạm (gợi ý) để còn nhắc; người dùng chọn hạn thật thì thay
        title: sg.title, deadline: isVague ? sg.deadlineSuggest : sg.deadline,
        remindBefore: (isVague ? sg.deadlineSuggest : sg.deadline) ? (sg.remind == null ? DATA.DEFAULT_REMIND : sg.remind) : null,
        list: sg.listId, source: { noteId: sg.noteId, lineIds: sg.lineIds.slice() }, origin: 'ai',
        checklist: !!sg.checklist, checked: {}, deadlineDefault: !!sg.deadlineDefault || isVague,
        needsDeadline: isVague, question: sg.deadlineQuestion, hint: sg.deadlineHint, deadlineDate: sg.deadlineDate, quote: sg.quote
      });
      sg.status = 'accepted'; sg.taskId = t.id;
      batch.push(t);
      if (isVague) vague.push(t);
    });
    st.lastBatch = batch.map(function (t) { return t.id; });
    vague.forEach(askDeadline);
    if (announce) {
      if (batch.length) {
        Toast.show('AI đã thêm ' + batch.length + ' việc', function () { removeBatch(batch.map(function (t) { return t.id; }), true); });
      } else {
        Toast.show('AI không thấy việc mới trong ghi chú này');
      }
    }
    S.changed();
    return batch;
  }

  function removeBatch(ids, silent) {
    var undos = ids.map(function (id) { return S.deleteTask(id); });
    S.changed();
    if (!silent) {
      Toast.show('Đã hoàn tác ' + undos.length + ' việc AI vừa thêm', function () { undos.reverse().forEach(function (u) { u(); }); });
    }
  }

  function retry() {
    var p = AI.pending(S.notes);
    if (p.length) ingest(p, false);
  }

  function setAuto(on) {
    st.auto = on;
    Log.add('AI tự động: ' + (on ? 'Bật' : 'Tắt'));
    if (on) {
      var p = AI.pending(S.notes);
      Toast.show('Đã bật AI tự động');
      if (p.length) ingest(p, true);
    }
    S.changed();
  }

  function reviewCard(t) {
    var src = t.source && S.noteById(t.source.noteId);
    return h('div', { class: 'review-card' },
      h('div', { class: 'ttitle static' }, t.title, h('span', { class: 'tag ai' }, 'AI')),
      h('div', { class: 'tmeta warn' }, 'Hạn chưa rõ' + (t.hint ? ': ' + t.hint : '')),
      t.question ? h('div', { class: 'card-ask' }, t.question) : null,
      t.deadline ? h('div', { class: 'tmeta' }, 'Tạm nhắc theo hạn gợi ý ' + U.deadlineText(t.deadline, S.now) + ' cho tới khi bạn chọn hạn.') : null,
      h('div', { class: 'tsub' }, h('span', { class: 'lchip' }, S.listName(t.list)),
        src ? UI.sourceBtns(t.source) : null),
      h('button', { type: 'button', class: 'btn danger wide', onclick: function () { chooseDeadline(t); } }, 'Chọn hạn'));
  }

  Options.c = {
    id: 'c', defaultRemind: DATA.DEFAULT_REMIND,
    reset: function () { st = fresh(); },
    retryAI: retry,
    onStart: function () {
      if (st.auto) ingest(AI.pending(S.notes), false);
    },
    onNoteSaved: function (note, newLines) {
      if (!st.auto || !newLines || !newLines.length) return;
      var virtual = Object.assign({}, note, { lines: newLines });
      ingest([virtual], true).then(function () { AI.markAnalyzed([note]); });
    },
    onTimeJump: function (t) {
      if (!st.reasked && t >= DATA.THU_MORNING) {
        st.reasked = true;
        needsReview().forEach(function (task) {
          if (!task.askedAgain) { task.askedAgain = true; askDeadline(task); }
        });
      }
    },
    decorateNoteLine: function () { return null; },
    homeAttention: function () { return needsReview().length; },
    renderHomeExtra: function () { return UI.aiStrip({ notice: false }); },
    renderTasksHeader: function () {
      var wrap = h('div', { class: 'c-head' });
      var strip = UI.aiStrip({ notice: true });
      if (strip) wrap.append(strip);
      wrap.append(h('div', { class: 'switch-row' },
        h('span', { class: 'sw-label' }, UI.icon('spark', 16), 'AI tự động'),
        h('button', {
          type: 'button', role: 'switch', 'aria-checked': st.auto ? 'true' : 'false', 'aria-label': 'AI tự động',
          class: 'switch' + (st.auto ? ' on' : ''), onclick: function () { setAuto(!st.auto); }
        }, h('i')),
        h('span', { class: 'sw-state' }, st.auto ? 'Bật' : 'Tắt')));
      if (!st.auto) wrap.append(h('div', { class: 'hint' }, 'AI sẽ không tự thêm việc mới.'));
      var rv = needsReview();
      if (rv.length) {
        wrap.classList.add('keep-empty');
        wrap.append(h('div', { class: 'sec-h red' }, 'Cần bạn xem (' + rv.length + ')'), h('div', { class: 'review-list' }, rv.map(reviewCard)));
      }
      return wrap;
    },
    renderTasksExtra: function () { return null; },
    renderTasksFooter: function () {
      var live = st.lastBatch.filter(function (id) { var t = S.taskById(id); return t && !t.done; });
      if (!live.length) return null;
      return h('button', { type: 'button', class: 'link center foot-link', onclick: function () { removeBatch(live, false); st.lastBatch = []; } }, 'Hoàn tác các việc AI vừa thêm');
    }
  };
})();
