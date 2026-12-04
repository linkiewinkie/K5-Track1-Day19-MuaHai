/* Component dùng chung: dựng DOM an toàn (h), icon, thông báo, toast hoàn tác, sheet sửa việc, bộ chọn nhắc, micro. */

/* h(tag, attrs, ...children): không bao giờ dùng innerHTML cho chữ động, nên chữ từ Claude luôn là textContent. */
window.h = function (tag, attrs) {
  var el = document.createElement(tag);
  var props = {};
  if (attrs) {
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') props[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
  }
  for (var i = 2; i < arguments.length; i++) h.append(el, arguments[i]);
  Object.keys(props).forEach(function (k) { el[k] = props[k]; });
  return el;
};
h.append = function (el, kid) {
  if (kid == null || kid === false) return;
  if (Array.isArray(kid)) { kid.forEach(function (k) { h.append(el, k); }); return; }
  el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
};

window.UI = {};

/* ---------- icon (markup tĩnh, không chứa dữ liệu người dùng) ---------- */
UI.ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  chevron: '<path d="M9 5l7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pencil: '<path d="M4 20l1-4L16.5 4.5a2 2 0 013 3L8 19l-4 1z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  folderplus: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/><path d="M12 10.5v5M9.5 13h5"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>',
  tasks: '<circle cx="12" cy="12" r="8"/><path d="M8.5 12.3l2.4 2.4 4.6-4.9"/>',
  wave: '<path d="M4 12v0M8 8v8M12 5v14M16 9v6M20 12v0"/>',
  note: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  camera: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.5"/>'
};

/* ---------- Mở ghi chú gốc ---------- */
/* src: {noteId, lineIds}. Mở ghi chú, đánh dấu và cuộn tới các dòng nguồn. */
UI.openSource = function (noteId, lineIds) {
  var focus = (lineIds || []).filter(function (id) { return id.split('.')[0] === noteId; });
  Log.add('Mở ghi chú gốc ' + noteId);
  S.go('note', { id: noteId, focus: focus });
};
/* Trả về mảng nút "Xem ghi chú gốc", mỗi ghi chú nguồn một nút. */
UI.sourceBtns = function (src, cls) {
  if (!src) return [];
  var ids = [], seen = {};
  (src.lineIds || []).forEach(function (l) { var n = l.split('.')[0]; if (!seen[n]) { seen[n] = 1; ids.push(n); } });
  if (!ids.length && src.noteId) ids.push(src.noteId);
  var out = [];
  ids.forEach(function (nid) {
    var note = S.noteById(nid);
    if (!note) return;
    out.push(h('button', {
      type: 'button', class: 'src-btn' + (cls ? ' ' + cls : ''),
      title: note.title, 'aria-label': 'Xem ghi chú gốc: ' + note.title,
      onclick: function (e) { e.stopPropagation(); UI.openSource(nid, src.lineIds); }
    }, UI.icon('note', 14), ids.length > 1 ? 'Xem “' + note.title + '”' : 'Xem ghi chú gốc'));
  });
  return out;
};
UI.icon = function (name, size) {
  var s = size || 20;
  var span = document.createElement('span');
  span.className = 'ico';
  span.innerHTML = '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (UI.ICONS[name] || '') + '</svg>';
  return span;
};

/* ---------- Thông báo (banner trên khung máy) ---------- */
window.Notify = {
  q: [],
  push: function (n) {
    n.id = n.id || 'nt' + (++S.seq);
    Notify.q.push(n);
    Log.add('Thông báo: ' + n.title + (n.body ? ' – ' + n.body : ''));
    Notify.render();
  },
  dismiss: function (id) {
    Notify.q = Notify.q.filter(function (n) { return n.id !== id; });
    Notify.render();
  },
  removeWhere: function (fn) { Notify.q = Notify.q.filter(function (n) { return !fn(n); }); Notify.render(); },
  clear: function () { Notify.q = []; Notify.render(); },
  render: function () {
    var host = document.getElementById('banner');
    if (!host) return;
    host.replaceChildren();
    var n = Notify.q[0];
    if (!n) return;
    var acts = (n.actions || []).slice(0, 2).map(function (a) {
      return h('button', {
        type: 'button', class: 'btn sm' + (a.primary ? ' primary' : '') + (a.danger ? ' danger' : ''),
        onclick: function () {
          Notify.dismiss(n.id);
          Log.add('Bấm "' + a.label + '" trên thông báo');
          if (a.run) a.run();
        }
      }, a.label);
    });
    host.append(h('div', { class: 'banner' + (n.urgent ? ' urgent' : '') },
      h('div', { class: 'banner-top' }, h('span', { class: 'banner-app' }, 'Ghi chú'),
        Notify.q.length > 1 ? h('span', { class: 'banner-more' }, '+' + (Notify.q.length - 1) + ' thông báo') : h('span', { class: 'banner-now' }, 'bây giờ')),
      h('div', { class: 'banner-title' }, n.title),
      n.body ? h('div', { class: 'banner-body' }, n.body) : null,
      acts.length ? h('div', { class: 'banner-actions' }, acts) : null));
  }
};

/* ---------- Toast hoàn tác ---------- */
window.Toast = {
  timer: null,
  show: function (msg, undo) {
    var host = document.getElementById('toast');
    if (!host) return;
    host.replaceChildren(h('div', { class: 'toast' }, h('span', { class: 'toast-msg' }, msg),
      undo ? h('button', { type: 'button', class: 'toast-undo', onclick: function () { Toast.hide(); Log.add('Hoàn tác'); undo(); } }, 'Hoàn tác') : null));
    host.classList.add('show');
    clearTimeout(Toast.timer);
    Toast.timer = setTimeout(Toast.hide, 5000);
  },
  hide: function () {
    clearTimeout(Toast.timer);
    var host = document.getElementById('toast');
    if (host) { host.classList.remove('show'); host.replaceChildren(); }
  }
};

/* ---------- Sheet ---------- */
window.Sheet = {
  cancel: null,
  open: function (build, opts) {
    Sheet.close();
    var host = document.getElementById('sheets');
    if (!host) return;
    Sheet.cancel = opts && opts.onCancel || null;
    var body = build(function () { Sheet.close(); });
    host.append(
      h('div', { class: 'sheet-back', onclick: function () { var c = Sheet.cancel; Sheet.close(); if (c) c(); } }),
      h('div', { class: 'sheet', role: 'dialog' }, h('div', { class: 'grab' }), body));
    host.classList.add('open');
  },
  close: function () {
    var host = document.getElementById('sheets');
    Sheet.cancel = null;
    if (host) { host.replaceChildren(); host.classList.remove('open'); }
  }
};

/* ---------- Mô tả việc / đề xuất ---------- */
UI.remindText = function (t) {
  if (t.snoozeAt) return 'Nhắc lại lúc ' + U.time(t.snoozeAt);
  if (!t.deadline || t.remindBefore == null) return null;
  var ra = S.remindAt(t);
  var other = U.dayDiff(ra, t.deadline) !== 0;
  return 'Nhắc ' + U.time(ra) + (other ? ' ' + U.day(ra) : '') + ' (' + U.remindBeforeText(t.remindBefore) + ')';
};
/* x là đề xuất AI (sg) hoặc việc đã tạo */
UI.metaLines = function (x) {
  var out = [];
  var remind = x.remindBefore !== undefined ? x.remindBefore : x.remind;
  if (x.deadline) {
    out.push((x.deadlineDefault ? 'Hạn gợi ý ' : 'Hạn ') + U.deadlineText(x.deadline, S.now));
    if (remind != null) {
      var ra = new Date(x.deadline.getTime() - remind * 60000);
      out.push('Nhắc ' + U.time(ra) + (U.dayDiff(ra, x.deadline) !== 0 ? ' ' + U.day(ra) : '') + ' (' + U.remindBeforeText(remind) + ')');
    }
  } else if (x.deadlineStatus === 'vague' || x.needsDeadline) {
    out.push('Hạn chưa rõ' + (x.deadlineHint || x.hint ? ': ' + (x.deadlineHint || x.hint) : ''));
  } else {
    out.push('Chưa có hạn');
  }
  return out;
};

/* ---------- Bộ chọn nhắc trước hạn ---------- */
UI.remindPicker = function (o) {
  var PRE = [[null, 'Không nhắc'], [0, 'Đúng hạn'], [30, '30 phút'], [120, '2 tiếng'], [1440, '1 ngày']];
  var val = o.value == null ? null : o.value;
  var custom = val != null && !PRE.some(function (p) { return p[0] === val; });
  var root = h('div', { class: 'remind' });
  var preview = h('div', { class: 'hint' });

  function updatePreview() {
    var dl = o.getDeadline ? o.getDeadline() : null;
    if (val == null) { preview.textContent = 'Sẽ không có lời nhắc.'; return; }
    if (!dl) { preview.textContent = ''; return; }
    var ra = new Date(dl.getTime() - val * 60000);
    preview.textContent = ra <= S.now
      ? 'Mốc nhắc này đã qua nên sẽ không có lời nhắc.'
      : 'Sẽ nhắc lúc ' + U.deadlineText(ra, S.now) + '.';
  }
  function set(v) { val = v; if (o.onChange) o.onChange(v); }

  function draw() {
    root.replaceChildren();
    var chips = PRE.map(function (p) {
      return h('button', { type: 'button', class: 'chip' + (!custom && val === p[0] ? ' on' : ''), onclick: function () { custom = false; set(p[0]); draw(); } }, p[1]);
    });
    chips.push(h('button', {
      type: 'button', class: 'chip' + (custom ? ' on' : ''),
      onclick: function () { custom = true; if (val == null || PRE.some(function (p) { return p[0] === val; })) val = 45; set(val); draw(); }
    }, 'Tự chọn'));
    root.append(h('div', { class: 'chips' }, chips));
    if (custom) {
      var unit = val % 1440 === 0 ? 1440 : val % 60 === 0 ? 60 : 1;
      var num = h('input', { type: 'number', min: '1', class: 'num', 'aria-label': 'Số', value: String(val / unit) });
      var sel = h('select', { class: 'sel', 'aria-label': 'Đơn vị', value: String(unit) },
        h('option', { value: '1' }, 'phút'), h('option', { value: '60' }, 'tiếng'), h('option', { value: '1440' }, 'ngày'));
      var upd = function () {
        var n = Math.max(1, Math.round(parseFloat(num.value) || 1));
        set(n * parseInt(sel.value, 10)); updatePreview();
      };
      num.addEventListener('input', upd); sel.addEventListener('change', upd);
      root.append(h('div', { class: 'custom-remind' }, num, sel, h('span', { class: 'muted' }, 'trước hạn')));
    }
    root.append(preview);
    updatePreview();
  }
  draw();
  root.refresh = updatePreview;
  return root;
};

/* ---------- Sheet sửa / tạo việc ----------
   o: {heading, draft:{title,deadline,remindBefore,list}, question, hint, titleLocked, hideList, requireDeadline,
       primaryLabel, secondaryLabel, onSecondary, onSave(draft), onDelete, onCancel, defaultRemind} */
UI.taskSheet = function (o) {
  var defaultRemind = o.defaultRemind !== undefined ? o.defaultRemind : Options.cur().defaultRemind;
  Sheet.open(function (close) {
    var d = Object.assign({ title: '', deadline: null, remindBefore: null, list: 'personal' }, o.draft);
    var touchedRemind = d.remindBefore != null;
    var titleIn = h('input', { type: 'text', id: 'sheet-title', class: 'inp', value: d.title, placeholder: 'Tên việc', autocomplete: 'off' });
    var dateIn = h('input', { type: 'date', id: 'sheet-date', class: 'inp', 'aria-label': 'Ngày hạn', value: d.deadline ? U.toDateInput(d.deadline) : '' });
    var timeIn = h('input', { type: 'time', id: 'sheet-time', class: 'inp', 'aria-label': 'Giờ hạn', value: d.deadline ? U.toTimeInput(d.deadline) : '' });
    var clearBtn = h('button', { type: 'button', class: 'link', onclick: function () { dateIn.value = ''; timeIn.value = ''; onDeadline(); } }, 'Xoá hạn');
    var remindBox = h('div', { class: 'remind-box' });
    var primary = h('button', { type: 'button', class: 'btn primary', onclick: save }, o.primaryLabel || 'Lưu');
    var picker = null;

    function readDeadline() { return dateIn.value && timeIn.value ? U.fromInputs(dateIn.value, timeIn.value) : null; }
    function drawRemind() {
      remindBox.replaceChildren();
      if (!d.deadline) { remindBox.append(h('div', { class: 'hint' }, 'Thêm hạn để được nhắc.')); picker = null; return; }
      picker = UI.remindPicker({ value: d.remindBefore, getDeadline: function () { return d.deadline; }, onChange: function (v) { touchedRemind = true; d.remindBefore = v; } });
      remindBox.append(h('div', { class: 'lbl' }, 'Nhắc trước hạn'), picker);
    }
    function onDeadline() {
      var had = !!d.deadline;
      d.deadline = readDeadline();
      clearBtn.hidden = !(dateIn.value || timeIn.value);
      if (d.deadline && !had && !touchedRemind && defaultRemind != null) d.remindBefore = defaultRemind;
      if (!d.deadline) d.remindBefore = null;
      if (had !== !!d.deadline) drawRemind(); else if (picker) picker.refresh();
      primary.disabled = !!o.requireDeadline && !d.deadline;
    }
    dateIn.addEventListener('input', onDeadline); timeIn.addEventListener('input', onDeadline);

    function save() {
      if (!o.titleLocked) {
        var t = titleIn.value.trim();
        if (!t) { titleIn.classList.add('bad'); titleIn.focus(); return; }
        d.title = t;
      }
      if (o.requireDeadline && !d.deadline) return;
      d.list = listSel ? listSel.value : d.list;
      close();
      o.onSave(d);
    }

    var listSel = o.hideList ? null : h('select', { id: 'sheet-list', class: 'inp', value: d.list }, S.lists.map(function (l) { return h('option', { value: l.id }, l.name); }));

    clearBtn.hidden = !(dateIn.value || timeIn.value);
    primary.disabled = !!o.requireDeadline && !d.deadline;
    drawRemind();
    var btns = [];
    if (o.onDelete) btns.push(h('button', { type: 'button', class: 'btn danger-outline', onclick: function () { close(); o.onDelete(); } }, 'Xoá'));
    if (o.secondaryLabel) btns.push(h('button', { type: 'button', class: 'btn', onclick: function () { close(); if (o.onSecondary) o.onSecondary(d); } }, o.secondaryLabel));
    btns.push(primary);
    if (o.onCancel || o.cancelLabel) { /* huỷ qua nền mờ */ }

    return h('div', { class: 'sheet-body' },
      h('div', { class: 'sheet-h' }, o.heading || 'Việc'),
      o.source ? h('div', { class: 'src-row' }, UI.sourceBtns(o.source).map(function (b) {
        b.addEventListener('click', function () { Sheet.close(); });
        return b;
      })) : null,
      o.question ? h('div', { class: 'ask' }, o.question) : null,
      o.hint ? h('div', { class: 'hint tight' }, o.hint) : null,
      o.titleLocked ? h('div', { class: 'locked-title' }, d.title) : h('div', { class: 'field' }, h('label', { class: 'lbl', for: 'sheet-title' }, 'Tên việc'), titleIn),
      h('div', { class: 'field' }, h('div', { class: 'lbl' }, 'Hạn'),
        h('div', { class: 'row2' }, dateIn, timeIn), clearBtn),
      remindBox,
      listSel ? h('div', { class: 'field' }, h('label', { class: 'lbl', for: 'sheet-list' }, 'Danh sách'), listSel) : null,
      h('div', { class: 'sheet-actions' }, btns));
  }, { onCancel: o.onCancel });
};

/* Hỏi lại hạn khi AI không chắc (B nhận việc mơ hồ, C "Chọn hạn") */
UI.deadlineSheet = function (o) {
  var base = o.sg || o.task;
  var date = base.deadlineDate || U.addDays(S.now, 1);
  UI.taskSheet({
    heading: 'Chọn hạn', question: o.question, titleLocked: true, hideList: true, requireDeadline: true,
    draft: { title: base.title, deadline: null, remindBefore: null, list: base.listId || base.list },
    hint: base.quote ? 'Ghi chú: “' + base.quote + '”' : null,
    defaultRemind: 120, primaryLabel: 'Lưu hạn',
    secondaryLabel: o.secondaryLabel, onSecondary: o.onSecondary, onCancel: o.onCancel,
    onSave: o.onSave, prefillDate: date
  });
  // điền sẵn ngày gợi ý (không điền giờ: giờ do người dùng chọn)
  var di = document.getElementById('sheet-date');
  if (di && !di.value) { di.value = U.toDateInput(date); di.dispatchEvent(new Event('input')); }
};

UI.confirmSheet = function (o) {
  Sheet.open(function (close) {
    return h('div', { class: 'sheet-body' },
      h('div', { class: 'sheet-h' }, o.title),
      o.body ? h('div', { class: 'sheet-p' }, o.body) : null,
      h('div', { class: 'sheet-actions' }, o.actions.map(function (a) {
        return h('button', { type: 'button', class: 'btn' + (a.primary ? ' primary' : '') + (a.danger ? ' danger' : ''), onclick: function () { close(); if (a.run) a.run(); } }, a.label);
      })));
  }, { onCancel: o.onCancel });
};

/* Nhắc lại sau: [30 phút nữa] hoặc [1 tiếng trước hạn], không cho chọn mốc sau hạn */
UI.snoozeSheet = function (t) {
  var opts = [];
  var in30 = new Date(S.now.getTime() + 30 * 60000);
  if (!t.deadline || in30 < t.deadline) opts.push({ label: '30 phút nữa', at: in30 });
  if (t.deadline) {
    var hr = new Date(t.deadline.getTime() - 3600000);
    if (hr > S.now) opts.push({ label: '1 tiếng trước hạn', at: hr });
  }
  Sheet.open(function (close) {
    return h('div', { class: 'sheet-body' },
      h('div', { class: 'sheet-h' }, 'Nhắc lại sau'),
      h('div', { class: 'sheet-p' }, t.title),
      opts.length
        ? h('div', { class: 'sheet-actions col' }, opts.map(function (o) {
          return h('button', {
            type: 'button', class: 'btn', onclick: function () {
              close(); S.snooze(t, o.at);
              Toast.show('Sẽ nhắc lại lúc ' + U.time(o.at));
            }
          }, o.label + ' (' + U.time(o.at) + ')');
        }))
        : h('div', { class: 'hint' }, 'Hạn đã qua hoặc rất gần, không còn mốc nhắc nào trước hạn.'),
      h('div', { class: 'sheet-actions' }, h('button', { type: 'button', class: 'btn', onclick: close }, 'Đóng')));
  });
};

/* ---------- Dải trạng thái AI: "AI đang đọc ghi chú…" + Dừng ---------- */
UI.aiStrip = function (o) {
  o = o || {};
  var a = S.ai;
  if (a.status === 'running') {
    return h('div', { class: 'ai-strip' }, h('span', { class: 'spin', 'aria-hidden': 'true' }), h('span', { class: 'ai-msg' }, 'AI đang đọc ghi chú…'),
      h('button', { type: 'button', class: 'btn sm', onclick: function () { Log.add('Bấm Dừng AI'); S.stopAI(); } }, UI.icon('stop', 14), 'Dừng'));
  }
  var retry = Options.cur().retryAI;
  if (a.status === 'cancelled' || a.status === 'busy' || a.status === 'error') {
    var msg = a.status === 'cancelled' ? 'Đã dừng. AI chưa đọc xong.' : a.status === 'busy' ? 'AI đang bận, thử lại sau.' : 'Chưa chạy được AI.';
    return h('div', { class: 'ai-strip warn' }, h('span', { class: 'ai-msg' }, msg),
      retry ? h('button', { type: 'button', class: 'btn sm', onclick: function () { retry(); } }, 'Thử lại') : null);
  }
  if (o.notice && a.status === 'done' && a.notice) return h('div', { class: 'ai-note' }, a.notice);
  return null;
};

/* ---------- Chụp / chọn ảnh ----------
   Ảnh lưu thật trong phiên (blob URL). Chữ nhận dạng là bản mẫu (DATA.DEMO_OCR): app chưa đọc ảnh thật.
   sinkFn(lines, {url, demo, name}) */
window.Photo = {
  button: function (sinkFn) {
    var input = h('input', { type: 'file', accept: 'image/*', class: 'file-hidden', tabindex: '-1', 'aria-hidden': 'true' });
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      input.value = '';
      if (!f) return;
      if (!/^image\//.test(f.type)) { Toast.show('Chỉ chọn được file ảnh'); return; }
      Log.add('Chọn ảnh "' + f.name + '"');
      sinkFn(DATA.DEMO_OCR.slice(), { url: URL.createObjectURL(f), demo: true, name: f.name });
      Toast.show('Bản demo: đã lưu ảnh, chữ nhận dạng là bản mẫu');
    });
    var btn = h('button', { type: 'button', class: 'dock-btn', 'aria-label': 'Chụp hoặc chọn ảnh', onclick: function () { input.click(); } }, UI.icon('camera', 22));
    return h('span', { class: 'dock-side' }, btn, input);
  }
};

/* ---------- Micro / ghi âm ---------- */
window.Mic = {
  on: false, st: 'idle', mode: null, partial: '', finals: [], api: null, sink: null, demoTimer: null, denied: false,
  init: async function () {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      var d = await window.claude.use('dictation');
      if (!d) return;
      Mic.api = d;
      // Khi đang ghi âm buổi test (Rec giữ luồng dictation), micro trong app chỉ "mượn" luồng đó.
      d.onPartial(function (e) {
        if (window.Rec && Rec.owns) Rec.partial(e.text || '');
        if (Mic.on && Mic.mode !== 'demo') { Mic.partial = e.text || ''; Mic.paint(); }
      });
      d.onFinal(function (e) {
        if (window.Rec && Rec.owns) Rec.final(e.text || '');
        if (Mic.on && Mic.mode !== 'demo') { Mic.finals.push(e.text); Mic.partial = ''; Mic.paint(); }
      });
      d.onState(function (e) {
        if (window.Rec && (Rec.owns || Rec.stopping) && Mic.mode !== 'real') {
          Rec.state(e);
          if (e.state === 'idle' && Mic.on && Mic.mode === 'shared') Mic.finish(false);
          return;
        }
        Mic.st = e.state;
        if (e.state === 'listening' && !Mic.t0) Mic.t0 = Date.now();
        if (e.state === 'idle') Mic.finish(false); else Mic.on = true;
        Mic.paint();
      });
    } catch (e) { /* không có dictation: dùng bản demo */ }
  },
  // Gọi thẳng từ click của người dùng (start() phải chạy đồng bộ trong cú click).
  toggle: function (sink) {
    if (Mic.on) { Mic.stop(); return; }
    Mic.sink = sink; Mic.finals = []; Mic.partial = '';
    if (window.Rec && Rec.owns) {
      // luồng lời nói thành chữ đang chạy cho buổi ghi âm: dùng chung, không bật lần nữa
      Mic.mode = 'shared'; Mic.on = true; Mic.st = 'listening'; Mic.t0 = Date.now();
      Log.add('Bấm micro (dùng chung với ghi âm buổi test)');
      Mic.paint();
      return;
    }
    if (Mic.api && !Mic.denied) {
      Mic.mode = 'real'; Mic.on = true; Mic.st = 'starting'; Mic.paint();
      Log.add('Bấm micro (ghi âm thật)');
      var p;
      try { p = Mic.api.start(); } catch (err) { p = Promise.reject(err); }
      p.catch(function (err) {
        Mic.on = false; Mic.st = 'idle';
        var code = err && err.code;
        if (code === 'not_granted' || code === 'unavailable') { Mic.denied = true; Mic.demo(); }
        else if (code !== 'dismissed' && code !== 'stopped') Toast.show('Chưa bật được micro. Bạn có thể gõ thay.');
        Mic.paint();
      });
    } else {
      Mic.demo();
    }
  },
  demo: function () {
    Mic.mode = 'demo'; Mic.on = true; Mic.st = 'listening'; Mic.t0 = Date.now(); Mic.paint();
    Log.add('Bấm micro (bản demo)');
    clearTimeout(Mic.demoTimer);
    Mic.demoTimer = setTimeout(function () { Mic.finals = [DATA.DEMO_TRANSCRIPT]; Mic.finish(true); }, 3000);
  },
  stop: function () {
    if (Mic.mode === 'shared') { if (Mic.partial) Mic.finals.push(Mic.partial); Mic.finish(false); return; }
    if (Mic.mode === 'demo') { clearTimeout(Mic.demoTimer); Mic.finals = [DATA.DEMO_TRANSCRIPT]; Mic.finish(true); return; }
    if (Mic.api) Mic.api.stop().catch(function () {});
  },
  finish: function (demo) {
    var was = Mic.on;
    Mic.on = false; Mic.st = 'idle'; Mic.partial = '';
    var text = Mic.finals.join('').trim();
    var sink = Mic.sink;
    var dur = Math.max(1, Math.round((Date.now() - (Mic.t0 || Date.now())) / 1000));
    Mic.finals = []; Mic.sink = null; Mic.t0 = 0; Mic.mode = null;
    if (was && text && sink) {
      Log.add('Ghi âm xong (' + dur + ' giây): "' + text + '"');
      sink(text, { demo: !!demo, dur: dur });
      if (demo) Toast.show('Bản demo: đã thêm bản chữ mẫu');
    }
    Mic.paint();
  },
  reset: function () {
    clearTimeout(Mic.demoTimer);
    if (Mic.on && Mic.mode === 'real' && Mic.api) Mic.api.stop().catch(function () {});
    // mode 'shared': luồng là của buổi ghi âm, không dừng
    Mic.on = false; Mic.st = 'idle'; Mic.partial = ''; Mic.finals = []; Mic.sink = null; Mic.t0 = 0;
  },
  caption: function () {
    if (!Mic.on) return '';
    if (Mic.mode === 'demo') return 'Đang ghi…';
    if (Mic.st === 'starting') return 'Đang bật micro…';
    return Mic.partial || Mic.finals.join('').trim() || 'Đang nghe…';
  },
  paint: function () {
    var cap = Mic.caption();
    document.querySelectorAll('.mic-btn').forEach(function (b) {
      b.classList.toggle('rec', Mic.on);
      b.setAttribute('aria-pressed', Mic.on ? 'true' : 'false');
      b.setAttribute('aria-label', Mic.on ? 'Dừng ghi âm' : 'Ghi âm');
    });
    document.querySelectorAll('.mic-bubble').forEach(function (b) { b.textContent = cap; b.hidden = !Mic.on; });
  },
  button: function (sinkFn) {
    var bubble = h('div', { class: 'mic-bubble', hidden: true, 'aria-live': 'polite' });
    var btn = h('button', { type: 'button', class: 'mic-btn', onclick: function () { Mic.toggle(sinkFn); } }, UI.icon('mic', 28));
    var wrap = h('div', { class: 'mic-wrap' }, bubble, btn);
    setTimeout(Mic.paint, 0);
    return wrap;
  }
};
