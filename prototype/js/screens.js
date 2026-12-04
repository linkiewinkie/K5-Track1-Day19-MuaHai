/* Ba màn dùng chung: Trang chủ (và danh sách), Ghi chú, Việc cần làm. Cộng màn soạn ghi chú. */
window.Screens = window.Screens || {};
(function () {
  var R = Routes.render;

  function nav(title, o) {
    o = o || {};
    return h('div', { class: 'nav' },
      h('button', { type: 'button', class: 'nav-back', onclick: function () { S.back(); } }, UI.icon('back', 22), o.backLabel || 'Ghi chú'),
      h('div', { class: 'nav-title' }, title),
      h('div', { class: 'nav-right' }, o.right || null));
  }

  function fmtNoteTime(d) {
    return U.same(d, S.now) ? U.time(d) : U.day(d) + ' ' + U.dmy(d);
  }

  function holdable(el, fn) {
    var timer = null, sx = 0, sy = 0, held = false;
    function cancel() { clearTimeout(timer); timer = null; }
    el.addEventListener('pointerdown', function (e) {
      held = false; sx = e.clientX; sy = e.clientY; cancel();
      timer = setTimeout(function () { held = true; timer = null; fn(); }, 520);
    });
    el.addEventListener('pointermove', function (e) { if (timer && (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8)) cancel(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { el.addEventListener(ev, cancel); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); cancel(); if (!held) fn(); });
    el.addEventListener('click', function (e) { if (held) { e.stopPropagation(); e.preventDefault(); held = false; } }, true);
  }

  /* ---------- Hàng ghi chú ---------- */
  function noteRow(n, query) {
    var preview;
    if (n.locked) preview = 'Ghi chú đã khoá';
    else {
      var hit = null;
      if (query) {
        var q = U.fold(query);
        n.lines.forEach(function (l) { if (!hit && U.fold(l.text).indexOf(q) >= 0) hit = l.text; });
      }
      preview = hit || (n.kind === 'photo' ? 'Ảnh chụp · ' : n.kind === 'audio' ? 'Ghi âm ' + (n.duration || '') + ' · ' : '') + (n.lines[0] ? n.lines[0].text : '');
    }
    return h('button', { type: 'button', class: 'nrow', onclick: function () { S.go('note', { id: n.id }); } },
      h('div', { class: 'nrow-top' }, h('span', { class: 'nrow-title' }, n.title), n.locked ? UI.icon('lock', 14) : null),
      h('div', { class: 'nrow-sub' }, h('span', { class: 'nrow-time' }, fmtNoteTime(n.at)), h('span', { class: 'nrow-prev' }, preview)),
      h('div', { class: 'nrow-list' }, S.listName(n.list)));
  }

  function matches(n, q) {
    var f = U.fold(q);
    if (U.fold(n.title).indexOf(f) >= 0) return true;
    if (n.locked) return false; // ghi chú khoá chỉ khớp theo tiêu đề
    return n.lines.some(function (l) { return U.fold(l.text).indexOf(f) >= 0; });
  }

  function createListSheet() {
    Sheet.open(function (close) {
      var inp = h('input', { type: 'text', id: 'new-list', class: 'inp', placeholder: 'Tên danh sách', autocomplete: 'off' });
      function go() {
        var name = inp.value.trim();
        if (!name) { inp.classList.add('bad'); inp.focus(); return; }
        close();
        S.lists.push({ id: 'l' + (++S.seq), name: name });
        Log.add('Tạo danh sách "' + name + '"');
        Toast.show('Đã tạo danh sách “' + name + '”');
        S.changed();
      }
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
      setTimeout(function () { inp.focus(); }, 50);
      return h('div', { class: 'sheet-body' }, h('div', { class: 'sheet-h' }, 'Danh sách mới'),
        h('div', { class: 'field' }, h('label', { class: 'lbl', for: 'new-list' }, 'Tên'), inp),
        h('div', { class: 'sheet-actions' }, h('button', { type: 'button', class: 'btn', onclick: close }, 'Huỷ'), h('button', { type: 'button', class: 'btn primary', onclick: go }, 'Tạo')));
    });
  }

  /* Xóa tất cả ghi chú: hỏi lại, rồi có Hoàn tác trên thông báo */
  function clearNotesSheet() {
    var n = S.notes.length;
    var locked = S.notes.filter(function (x) { return x.locked; }).length;
    UI.confirmSheet({
      title: 'Xóa tất cả ghi chú?',
      body: n + ' ghi chú sẽ bị xóa' + (locked ? ', kể cả ' + locked + ' ghi chú đã khoá' : '') + '. Các việc đã tạo vẫn được giữ, nhưng không còn mở được ghi chú gốc.',
      actions: [
        { label: 'Huỷ' },
        { label: 'Xóa tất cả', danger: true, run: function () { var undo = S.clearNotes(); Toast.show('Đã xóa ' + n + ' ghi chú', undo); } }
      ]
    });
  }

  /* ---------- Trang chủ ---------- */
  R.home = function () {
    var o = Options.cur();
    var root = h('div', { class: 'screen home' });
    var body = h('div', { class: 'body' });
    var results = h('div', { class: 'results' });
    var search = h('input', { type: 'search', id: 'search', class: 'search-in', placeholder: 'Tìm kiếm', value: S.ui.search || '', autocomplete: 'off', 'aria-label': 'Tìm kiếm' });

    function draw() {
      results.replaceChildren();
      var q = (S.ui.search || '').trim();
      if (q) {
        var found = S.notesSorted().filter(function (n) { return matches(n, q); });
        results.append(h('div', { class: 'sec-h' }, found.length ? found.length + ' kết quả' : 'Không có kết quả'));
        found.forEach(function (n) { results.append(noteRow(n, q)); });
        return;
      }
      var extra = o.renderHomeExtra ? o.renderHomeExtra() : null;
      if (extra) results.append(extra);
      var attn = o.homeAttention ? o.homeAttention() : 0;
      results.append(h('button', { type: 'button', class: 'row', onclick: function () { S.go('tasks'); } },
        h('span', { class: 'row-ico' }, UI.icon('tasks', 22)),
        h('span', { class: 'grow' }, 'Việc cần làm'),
        attn > 0 ? h('span', { class: 'badge red', 'aria-label': attn + ' việc cần xử lý' }, attn) : null,
        h('span', { class: 'count' }, S.openCount()),
        UI.icon('chevron', 16)));
      results.append(h('div', { class: 'sec-h' }, 'Danh sách'));
      var box = h('div', { class: 'group' });
      S.lists.forEach(function (l) {
        var c = S.notes.filter(function (n) { return n.list === l.id; }).length;
        box.append(h('button', { type: 'button', class: 'row', onclick: function () { S.go('list', { id: l.id }); } },
          h('span', { class: 'grow' }, l.name), h('span', { class: 'count' }, c), UI.icon('chevron', 16)));
      });
      results.append(box);
      results.append(h('div', { class: 'sec-h' }, 'Gần đây'));
      S.notesSorted().forEach(function (n) { results.append(noteRow(n)); });
      if (!S.notes.length) results.append(h('div', { class: 'empty' }, 'Chưa có ghi chú. Bấm nút bút để viết.'));
      else results.append(h('button', { type: 'button', class: 'btn danger-outline wide clear-notes', onclick: clearNotesSheet }, UI.icon('trash', 16), 'Xóa tất cả ghi chú'));
    }
    search.addEventListener('input', function () { S.ui.search = search.value; draw(); });
    draw();

    body.append(h('h1', { class: 'big' }, 'Ghi chú'),
      h('label', { class: 'search', for: 'search' }, UI.icon('search', 16), search),
      results, h('div', { class: 'pad-bottom' }));
    root.append(body,
      h('div', { class: 'fabs' },
        h('button', { type: 'button', class: 'fab', 'aria-label': 'Tạo danh sách', onclick: createListSheet }, UI.icon('folderplus', 22)),
        h('button', { type: 'button', class: 'fab main', 'aria-label': 'Soạn ghi chú', onclick: function () { S.go('compose', {}); } }, UI.icon('pencil', 22))));
    return root;
  };

  R.list = function (p) {
    var root = h('div', { class: 'screen' });
    var notes = S.notesSorted().filter(function (n) { return n.list === p.id; });
    var body = h('div', { class: 'body' }, h('h1', { class: 'big' }, S.listName(p.id)),
      notes.length ? notes.map(function (n) { return noteRow(n); }) : h('div', { class: 'empty' }, 'Chưa có ghi chú.'),
      h('div', { class: 'pad-bottom' }));
    root.append(nav(S.listName(p.id)), body,
      h('div', { class: 'fabs' }, h('span'),
        h('button', { type: 'button', class: 'fab main', 'aria-label': 'Soạn ghi chú', onclick: function () { S.go('compose', { list: p.id }); } }, UI.icon('pencil', 22))));
    return root;
  };

  /* ---------- Ghi chú ---------- */
  function noteBody(note, focus) {
    var o = Options.cur();
    var box = h('div', { class: 'lines' });
    note.lines.forEach(function (line, i) {
      var tasks = S.tasksForLine(line.id);
      var linked = tasks.length > 0;
      var done = linked && tasks.every(function (t) { return S.lineDone(t, line.id); });
      var deco = (o.decorateNoteLine && o.decorateNoteLine(line, { note: note, linked: linked, done: done })) || {};
      var el = h('div', { class: 'line' + (linked ? ' linked' : '') + (done ? ' done' : '') + (deco.cls ? ' ' + deco.cls : '') + (focus && focus.indexOf(line.id) >= 0 ? ' focus' : ''), 'data-line': line.id },
        h('span', { class: 'txt' }, line.text),
        line.demo ? h('span', { class: 'tag demo' }, 'Bản demo') : null,
        linked ? h('span', { class: 'chk', title: done ? 'Việc đã xong' : 'Đã thành việc' }, UI.icon('check', 12)) : null);
      if (deco.onTap) { el.classList.add('tap'); el.addEventListener('click', deco.onTap); }
      if (deco.onHold) holdable(el, deco.onHold);
      if (line.rec) {
        // dòng này đến từ một lần ghi âm: hiện bản ghi (thời lượng, giờ ghi) rồi tới bản chữ
        box.append(h('div', { class: 'rec-block' }, audioBar(fmtSecs(line.rec.dur), 'Ghi âm ' + U.time(line.rec.at), line.id.length * 13), h('div', { class: 'cap tight' }, 'Bản chữ')));
      }
      // dòng đến từ ảnh người dùng chọn: hiện ảnh một lần ở dòng đầu của ảnh, bản chữ nhận dạng nằm ngay dưới
      if (line.photo && !(i > 0 && note.lines[i - 1].photo === line.photo)) box.append(photoBlock(line.photo));
      box.append(el);
      if (deco.after) box.append(deco.after);
    });
    return box;
  }

  /* Ảnh người dùng chọn kèm bản chữ nhận dạng. Chữ là bản mẫu, app chưa đọc ảnh thật. */
  function photoBlock(p, small) {
    var wrap = h('div', { class: 'photo' });
    var img = h('img', { src: p.url, alt: 'Ảnh đã chọn' });
    img.addEventListener('error', function () { var ph = h('div'); ph.innerHTML = PHOTO; wrap.replaceChildren(ph.firstChild); }); // markup tĩnh
    wrap.append(img);
    return h('div', { class: 'rec-block' }, wrap, h('div', { class: 'cap tight' }, 'Chữ nhận dạng được từ ảnh' + (p.demo ? ' (bản demo)' : '')));
  }

  /* Phần đầu ghi chú theo loại: ảnh chụp hoặc ghi âm. Dùng ở màn ghi chú và màn tổng kết. */
  function noteMedia(note) {
    var out = [];
    if (note.kind === 'photo') {
      var ph = h('div', { class: 'photo' });
      ph.innerHTML = PHOTO; // markup tĩnh
      out.push(ph, h('div', { class: 'cap' }, 'Chữ nhận dạng được từ ảnh'));
    }
    if (note.kind === 'audio') out.push(audioBar(note.duration || '0:06'), h('div', { class: 'cap' }, 'Bản chữ'));
    return out;
  }

  var PHOTO = '<svg viewBox="0 0 320 150" role="img" aria-label="Ảnh chụp tờ giấy viết tay"><rect width="320" height="150" rx="10" fill="#8a8f98"/><g transform="rotate(-3 160 75)"><rect x="38" y="12" width="244" height="126" rx="3" fill="#f6f4ee"/><path d="M58 42c8-10 14 8 22-2s12 8 20-2 14 6 22-1 12 6 20-2 14 4 22-2 12 4 20-1" fill="none" stroke="#2f3f78" stroke-width="2.4" stroke-linecap="round"/><path d="M58 76c10-8 12 6 22-2s14 6 22-2 12 6 20 0 12 4 20-2" fill="none" stroke="#2f3f78" stroke-width="2.4" stroke-linecap="round"/><path d="M58 108c8-6 14 6 22 0s12 4 22-1" fill="none" stroke="#2f3f78" stroke-width="2.4" stroke-linecap="round"/></g></svg>';

  function fmtSecs(s) { s = Math.max(1, Math.round(s)); return Math.floor(s / 60) + ':' + U.p2(s % 60); }

  /* Thanh bản ghi. Ứng dụng chỉ lưu thời lượng và bản chữ; bấm phát sẽ báo rõ là chưa có âm thanh. */
  function audioBar(dur, label, seed0) {
    var bars = [];
    var seed = seed0 || 7;
    for (var i = 0; i < 34; i++) {
      seed = (seed * 37 + 11) % 97;
      bars.push(h('i', { style: { height: (6 + (seed % 22)) + 'px' } }));
    }
    return h('div', { class: 'audio' },
      h('button', { type: 'button', class: 'audio-play', 'aria-label': 'Phát bản ghi', onclick: function () { Toast.show('Bản demo: chỉ lưu bản chữ, chưa lưu âm thanh'); } }, h('span', { class: 'tri' })),
      h('div', { class: 'audio-mid' }, label ? h('div', { class: 'audio-lbl' }, label) : null, h('div', { class: 'wave', 'aria-hidden': 'true' }, bars)),
      h('span', { class: 'audio-dur' }, dur));
  }

  R.note = function (p) {
    var note = S.noteById(p.id);
    var root = h('div', { class: 'screen note' });
    if (!note) { root.append(nav('Ghi chú'), h('div', { class: 'body' }, h('div', { class: 'empty' }, 'Không tìm thấy ghi chú.'))); return root; }
    var head = h('div', { class: 'note-head' },
      h('h1', { class: 'note-title' }, note.title),
      h('div', { class: 'note-meta' }, U.day(note.at) + ' ' + U.dmy(note.at) + ' lúc ' + U.time(note.at) + ' · ' + S.listName(note.list)));
    if (note.locked) {
      root.append(nav(''), h('div', { class: 'body locked' },
        h('div', { class: 'lock-ico' }, UI.icon('lock', 40)),
        h('div', { class: 'lock-h' }, 'Đã khoá'),
        h('div', { class: 'muted center' }, note.title),
        h('button', { type: 'button', class: 'btn primary', onclick: function () { Toast.show('Bản demo: chưa mở khoá được ghi chú'); } }, 'Mở khoá')));
      return root;
    }
    var body = h('div', { class: 'body' }, head);
    h.append(body, noteMedia(note));
    var focus = p.focus || [];
    if (focus.length) body.append(h('div', { class: 'src-banner' }, UI.icon('note', 14), 'Đang xem ghi chú gốc của việc. Dòng liên quan được đánh dấu.'));
    body.append(noteBody(note, focus), h('div', { class: 'pad-bottom mic-pad' }));
    if (focus.length) {
      // chỉ cuộn khi mở lần đầu, không cuộn lại mỗi lần vẽ lại màn
      if (!p.scrolled) {
        p.scrolled = true;
        setTimeout(function () { var el = body.querySelector('.line.focus'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 60);
      }
    }
    var o = Options.cur();
    var mic = Mic.button(function (text, info) {
      var added = S.appendLines(note.id, [text]);
      added.forEach(function (l) {
        l.rec = { dur: info && info.dur || 1, at: new Date(S.now) };
        if (info && info.demo) l.demo = true;
      });
      S.changed();
      if (o.onNoteSaved) o.onNoteSaved(note, added);
    });
    var photo = Photo.button(function (lines, info) {
      var added = S.appendLines(note.id, lines);
      added.forEach(function (l) { l.photo = info; });
      S.changed();
      if (o.onNoteSaved) o.onNoteSaved(note, added);
    });
    root.append(nav('', { backLabel: 'Ghi chú' }), body, h('div', { class: 'mic-dock' }, photo, mic, h('span', { class: 'dock-side' })));
    return root;
  };

  /* ---------- Soạn ghi chú ---------- */
  Routes.enter.compose = function (p) { S.ui.compose = { title: '', text: '', list: p.list || 'personal' }; };
  R.compose = function () {
    var c = S.ui.compose || (S.ui.compose = { title: '', text: '', list: 'personal' });
    var o = Options.cur();
    var title = h('input', { type: 'text', id: 'c-title', class: 'inp plain', placeholder: 'Tiêu đề', value: c.title, autocomplete: 'off' });
    var text = h('textarea', { id: 'c-text', class: 'inp plain area', placeholder: 'Viết ghi chú. Mỗi dòng là một ý.', rows: '8' }, c.text);
    text.value = c.text;
    var sel = h('select', { id: 'c-list', class: 'sel', value: c.list, 'aria-label': 'Danh sách' }, S.lists.map(function (l) { return h('option', { value: l.id }, l.name); }));
    title.addEventListener('input', function () { c.title = title.value; });
    text.addEventListener('input', function () { c.text = text.value; });
    sel.addEventListener('change', function () { c.list = sel.value; });
    function save() {
      if (!c.text.trim()) { Toast.show('Chưa có nội dung để lưu'); return; }
      var note = S.addNote({ title: c.title, text: c.text, list: c.list });
      // gắn ảnh vào các dòng bản chữ của ảnh đó
      (c.photos || []).forEach(function (p) {
        p.lines.forEach(function (txt) {
          for (var i = 0; i < note.lines.length; i++) {
            if (!note.lines[i].photo && note.lines[i].text === txt) { note.lines[i].photo = p.info; break; }
          }
        });
      });
      // gắn bản ghi âm vào dòng có đúng bản chữ đó
      (c.recs || []).forEach(function (r) {
        for (var i = 0; i < note.lines.length; i++) {
          if (!note.lines[i].rec && note.lines[i].text === r.text) { note.lines[i].rec = { dur: r.dur, at: r.at }; if (r.demo) note.lines[i].demo = true; break; }
        }
      });
      S.ui.compose = null;
      S.home();
      Toast.show('Đã lưu ghi chú');
      if (o.onNoteSaved) o.onNoteSaved(note, note.lines);
    }
    var root = h('div', { class: 'screen compose' });
    root.append(nav('Ghi chú mới', { right: h('button', { type: 'button', class: 'btn sm primary', onclick: save }, 'Lưu') }),
      h('div', { class: 'body' }, h('div', { class: 'field row-field' }, h('span', { class: 'lbl' }, 'Danh sách'), sel), title,
        (c.recs || []).map(function (r) { return h('div', { class: 'rec-block' }, audioBar(fmtSecs(r.dur), 'Ghi âm ' + U.time(r.at), 21)); }),
        (c.photos || []).map(function (p) { return photoBlock(p.info); }),
        text, h('div', { class: 'pad-bottom mic-pad' })),
      h('div', { class: 'mic-dock' },
        Photo.button(function (lines, info) {
          c.text = (c.text.replace(/\s+$/, '') ? c.text.replace(/\s+$/, '') + '\n' : '') + lines.join('\n');
          (c.photos = c.photos || []).push({ info: info, lines: lines.map(function (s) { return s.trim(); }) });
          S.changed();
        }),
        Mic.button(function (t, info) {
          c.text = (c.text.replace(/\s+$/, '') ? c.text.replace(/\s+$/, '') + '\n' : '') + t;
          (c.recs = c.recs || []).push({ text: t.trim(), dur: info && info.dur || 1, at: new Date(S.now), demo: !!(info && info.demo) });
          S.changed();
        }),
        h('span', { class: 'dock-side' })));
    return root;
  };

  /* ---------- Việc cần làm ---------- */
  function openEdit(t) {
    UI.taskSheet({
      heading: 'Sửa việc', source: t.source,
      draft: { title: t.title, deadline: t.deadline, remindBefore: t.remindBefore, list: t.list },
      onSave: function (d) {
        S.updateTask(t.id, { title: d.title, deadline: d.deadline, remindBefore: d.remindBefore, list: d.list, needsDeadline: d.deadline ? false : t.needsDeadline });
        S.changed();
      },
      onDelete: function () { var undo = S.deleteTask(t.id); Toast.show('Đã xoá “' + t.title + '”', undo); }
    });
  }
  function openAdd() {
    var f = S.ui.taskFilter;
    var dl = U.defaultDeadline(S.now);
    UI.taskSheet({
      heading: 'Thêm việc', primaryLabel: 'Thêm', hint: 'Điền sẵn hạn gợi ý để được nhắc, bạn sửa được.',
      draft: { title: '', deadline: dl, remindBefore: DATA.DEFAULT_REMIND, list: f !== 'all' ? f : 'personal' },
      onSave: function (d) {
        S.addTask({ title: d.title, deadline: d.deadline, remindBefore: d.remindBefore, list: d.list, origin: 'user',
          deadlineDefault: !!(d.deadline && d.deadline.getTime() === dl.getTime()) });
        Toast.show('Đã thêm “' + d.title + '”');
        S.changed();
      }
    });
  }

  function taskRow(t, opt) {
    opt = opt || {};
    var meta = [];
    if (t.deadline) meta.push((t.deadlineDefault ? 'Hạn gợi ý ' : 'Hạn ') + (opt.fullDeadline ? U.deadlineText(t.deadline, S.now) : U.time(t.deadline)));
    var rt = UI.remindText(t);
    if (rt && !t.done) meta.push(rt);
    var src = t.source && S.noteById(t.source.noteId);
    return h('div', { class: 'trow' + (t.done ? ' done' : '') + (opt.over ? ' over' : '') },
      h('button', {
        type: 'button', class: 'tick' + (t.done ? ' on' : ''), 'aria-label': t.done ? 'Bỏ đánh dấu xong' : 'Đánh dấu xong',
        onclick: function (e) {
          e.stopPropagation();
          if (t.done) { S.reopenTask(t.id); return; }
          var undo = S.completeTask(t.id);
          Toast.show('Đã xong “' + t.title + '”', undo);
        }
      }, t.done ? UI.icon('check', 14) : null),
      h('div', { class: 'tmain' },
        h('button', { type: 'button', class: 'ttitle', onclick: function () { openEdit(t); } }, t.title, t.origin === 'ai' ? h('span', { class: 'tag ai' }, 'AI') : null),
        meta.length ? h('div', { class: 'tmeta' }, meta.join(' · ')) : null,
        t.checklist ? h('div', { class: 'tcheck' },
          S.checklistIds(t).map(function (id) {
            var on = !!t.checked[id];
            return h('button', {
              type: 'button', class: 'citem' + (on ? ' on' : ''), role: 'checkbox', 'aria-checked': on ? 'true' : 'false',
              onclick: function (e) { e.stopPropagation(); var undo = S.toggleItem(t.id, id); if (!on && t.done) Toast.show('Đã xong “' + t.title + '”', undo); }
            }, h('span', { class: 'cbox' }, on ? UI.icon('check', 11) : null), h('span', { class: 'ctxt' }, S.lineText(t, id)));
          }),
          h('div', { class: 'cprog' }, S.checkedCount(t) + '/' + S.checklistIds(t).length + ' mục')) : null,
        h('div', { class: 'tsub' },
          h('span', { class: 'lchip' }, S.listName(t.list)),
          src ? UI.sourceBtns(t.source) : null),
        !t.deadline && !t.done ? h('button', { type: 'button', class: 'mini', onclick: function () { openEdit(t); } }, 'Thêm hạn để được nhắc') : null,
        opt.over && !t.done ? h('div', { class: 'over-actions' },
          h('button', { type: 'button', class: 'btn sm primary', onclick: function () { var undo = S.completeTask(t.id); Toast.show('Đã xong “' + t.title + '”', undo); } }, 'Xong rồi'),
          h('button', { type: 'button', class: 'btn sm', onclick: function () { openEdit(t); } }, 'Dời hạn'),
          h('button', { type: 'button', class: 'btn sm', onclick: function () { var undo = S.deleteTask(t.id); Toast.show('Đã bỏ “' + t.title + '”', undo); } }, 'Bỏ')) : null));
  }
  Screens.noteMedia = noteMedia;
  Screens.taskRow = taskRow;
  Screens.openEdit = openEdit;

  R.tasks = function () {
    var o = Options.cur();
    var root = h('div', { class: 'screen tasks' });
    var f = S.ui.taskFilter;
    var vis = function (t) { return f === 'all' || t.list === f; };
    var open = S.tasks.filter(function (t) { return !t.done && !t.needsDeadline && vis(t); });
    var overdue = open.filter(function (t) { return t.deadline && t.deadline < S.now; }).sort(function (a, b) { return a.deadline - b.deadline; });
    var dated = open.filter(function (t) { return t.deadline && t.deadline >= S.now; }).sort(function (a, b) { return a.deadline - b.deadline; });
    var none = open.filter(function (t) { return !t.deadline; });
    var done = S.tasks.filter(function (t) { return t.done && vis(t); });

    var chips = [{ id: 'all', name: 'Tất cả' }].concat(S.lists).map(function (l) {
      return h('button', { type: 'button', class: 'chip' + (f === l.id ? ' on' : ''), onclick: function () { S.ui.taskFilter = l.id; S.changed(); } }, l.name);
    });

    var body = h('div', { class: 'body' });
    body.append(h('h1', { class: 'big' }, 'Việc cần làm'), h('div', { class: 'chips scroll' }, chips));
    var hdr = o.renderTasksHeader ? o.renderTasksHeader() : null;
    if (hdr) body.append(hdr);

    function group(title, items, opt) {
      if (!items.length) return;
      body.append(h('div', { class: 'sec-h' + (opt && opt.red ? ' red' : '') }, title), h('div', { class: 'group tasks-g' }, items.map(function (t) { return taskRow(t, opt); })));
    }
    group('Quá hạn', overdue, { over: true, fullDeadline: true, red: true });
    var days = [];
    dated.forEach(function (t) {
      var key = U.startOfDay(t.deadline).getTime();
      var g = days.filter(function (d) { return d.key === key; })[0];
      if (!g) { g = { key: key, label: U.relDay(t.deadline, S.now), items: [] }; days.push(g); }
      g.items.push(t);
    });
    days.forEach(function (g) { group(g.label, g.items); });
    group('Chưa có hạn', none);
    var extra = o.renderTasksExtra ? o.renderTasksExtra() : null;
    if (extra) body.append(extra);

    if (!overdue.length && !dated.length && !none.length && !extra && !(hdr && hdr.classList.contains('keep-empty'))) {
      body.append(h('div', { class: 'empty' }, 'Chưa có việc nào.'));
    }

    if (done.length) {
      body.append(h('button', { type: 'button', class: 'sec-h toggle', onclick: function () { S.ui.doneOpen = !S.ui.doneOpen; S.changed(); } },
        'Đã xong (' + done.length + ')', h('span', { class: 'caret' + (S.ui.doneOpen ? ' open' : '') }, UI.icon('chevron', 14))));
      if (S.ui.doneOpen) body.append(h('div', { class: 'group tasks-g' }, done.map(function (t) { return taskRow(t); })));
    }
    var foot = o.renderTasksFooter ? o.renderTasksFooter() : null;
    if (foot) body.append(foot);
    body.append(h('div', { class: 'pad-bottom' }));

    root.append(nav('Việc cần làm', { right: h('button', { type: 'button', class: 'btn sm primary', onclick: openAdd }, '+ Thêm việc') }), body);
    return root;
  };

  window.Screens = Object.assign(window.Screens || {}, { noteBody: noteBody, nav: nav, holdable: holdable, openAdd: openAdd });
})();
