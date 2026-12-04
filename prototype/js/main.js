/* Khởi động: chọn option qua #a | #b | #c (hoặc ?opt=a|b|c khi chạy cục bộ), dựng khung điện thoại, thanh tua giờ, nhật ký thao tác.
   Trong Artifact trên claude.ai chuỗi truy vấn không đi qua được, nên ưu tiên dùng hash. Thêm "-log" (ví dụ #b-log) để bật nhật ký. */
(function () {
  var cur = { opt: null, log: false };
  var lastKey = null;

  function $(id) { return document.getElementById(id); }

  function parseLocation() {
    var m = (location.hash || '').replace('#', '').match(/^([abc])(-log)?$/i);
    if (m) return { opt: m[1].toLowerCase(), log: !!m[2] };
    try {
      var q = new URLSearchParams(location.search);
      var o = q.get('opt');
      if (o && /^[abc]$/i.test(o)) return { opt: o.toLowerCase(), log: q.get('log') === '1' };
    } catch (e) {}
    return { opt: null, log: false };
  }

  /* ----- vẽ màn hiện tại ----- */
  function render() {
    var screen = $('screen');
    if (!screen) return;
    var top = S.top();
    var key = top.name + JSON.stringify(top.params);
    var prev = screen.querySelector('.body');
    var keep = lastKey === key && prev ? prev.scrollTop : 0;
    var fn = Routes.render[top.name];
    var el = fn ? fn(top.params) : h('div', { class: 'screen' });
    if (lastKey !== key) el.classList.add('enter');
    screen.replaceChildren(el);
    var nb = el.querySelector('.body');
    if (nb && keep) nb.scrollTop = keep;
    lastKey = key;
    clock();
  }

  function clock() {
    var t = $('sb-time'); if (t) t.textContent = U.time(S.now);
    var n = $('sim-now'); if (n) n.textContent = U.day(S.now) + ' ' + U.time(S.now);
    var a = $('j-tonight'), b = $('j-fri');
    if (a) a.disabled = S.now >= DATA.TONIGHT;
    if (b) b.disabled = S.now >= DATA.FRIDAY;
  }

  /* ----- vừa khít màn hình ----- */
  function fit() {
    var wrap = $('phone-wrap');
    if (!wrap) return;
    var narrow = window.innerWidth <= 560;
    var z = narrow ? 1 : Math.min(1, (window.innerHeight - 40) / 880);
    wrap.style.zoom = z;
    S.zoom = z;
  }

  /* ----- nhật ký thao tác ----- */
  function logLine(it) {
    var box = $('log-list');
    if (!box) return;
    var sim = it.sim ? U.time(it.sim) : '--:--';
    var real = U.p2(it.real.getHours()) + ':' + U.p2(it.real.getMinutes()) + ':' + U.p2(it.real.getSeconds());
    box.append(h('div', { class: 'log-row' }, h('span', { class: 'log-t' }, real), h('span', { class: 'log-s' }, 'giả lập ' + sim), h('span', { class: 'log-x' }, it.text)));
    box.scrollTop = box.scrollHeight;
  }
  function showLog(on) {
    var l = $('log'); if (!l) return;
    l.hidden = !on;
    $('log-list').replaceChildren();
    if (on) Log.items.forEach(logLine);
  }

  /* ----- vào / thoát một option ----- */
  function startOption(opt, log) {
    cur.opt = opt; cur.log = log;
    document.body.setAttribute('data-view', 'app');
    var tag = $('sim-opt'); if (tag) tag.textContent = 'Phương án ' + opt.toUpperCase();
    document.title = 'Gom việc từ ghi chú · Phương án ' + opt.toUpperCase();
    lastKey = null;
    lastAct = Date.now();
    showLog(false);
    // đổi phương án thì giữ ghi chú; lần mở đầu tiên (chưa có ghi chú) thì nạp dữ liệu mẫu
    S.reset(opt, { keepData: S.seeded });
    showLog(log);
    fit();
    Tour.enter(opt);
  }
  function showChooser() {
    cur.opt = null;
    Tour.leave();
    document.body.setAttribute('data-view', 'chooser');
    S.epoch++;
    document.title = 'Gom việc từ ghi chú';
  }
  var stickyLog = false; // đã mở bằng "-log" thì giữ nhật ký suốt lần tải trang, kể cả khi đổi phương án
  function apply() {
    var p = parseLocation();
    if (p.log) stickyLog = true;
    p.log = p.log || stickyLog;
    // lần mở đầu không có #: vẫn phải hiện màn chọn phương án (trước đây bị bỏ qua, ra màn trống)
    if (p.opt === cur.opt && p.log === cur.log && document.body.hasAttribute('data-view')) return;
    if (p.opt) startOption(p.opt, p.log); else showChooser();
  }
  function select(opt) {
    try { location.hash = opt ? '#' + opt + (stickyLog ? '-log' : '') : ''; } catch (e) {}
    if (opt) { if (cur.opt !== opt) startOption(opt, stickyLog); } else showChooser();
  }
  window.Main = { select: select };

  /* ----- ghi mọi cú bấm vào nhật ký (dùng cho phiếu ghi Fact-First) ----- */
  function where(el) {
    if (el.closest('#tour-layer')) return 'Hướng dẫn';
    if (el.closest('.sim')) return 'Khung bên';
    if (el.closest('.chooser')) return 'Màn chọn';
    if (el.closest('#banner')) return 'Thông báo';
    if (el.closest('#toast')) return 'Toast';
    if (el.closest('#sheets')) return 'Sheet';
    return 'Màn ' + (S.nav && S.nav.length ? S.top().name : '?');
  }
  function labelOf(el) {
    var t = el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || el.tagName;
    t = String(t).trim().replace(/\s+/g, ' ');
    return t.length > 60 ? t.slice(0, 60) + '…' : t;
  }
  /* Khoảng lặng: từ cú bấm trước tới cú bấm này lâu hơn HESITATE giây thì ghi một dòng, kèm màn và bước hướng dẫn lúc đó,
     để đối chiếu với bản ghi âm xem người thử vướng ở đâu. */
  var HESITATE = 8, lastAct = 0;
  function noteGap() {
    var now = Date.now();
    if (lastAct && document.body.getAttribute('data-view') === 'app') {
      var g = Math.round((now - lastAct) / 1000);
      if (g >= HESITATE) {
        var at = 'màn ' + (S.nav && S.nav.length ? S.top().name : '?');
        var t = Tour.status(); if (t) at += ', hướng dẫn bước ' + t;
        if (document.getElementById('sheets').classList.contains('open')) at += ', đang mở sheet';
        Log.add('⏸ Không bấm gì ' + g + ' giây (' + at + ')');
      }
    }
    lastAct = now;
  }
  function trackClicks() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('button, a, .line.tap, [role="switch"], [role="checkbox"]');
      if (!el) return;
      if (!el.closest('.sim')) noteGap();
      var line = el.getAttribute('data-line');
      Log.add('Bấm [' + where(el) + '] ' + (line ? 'dòng "' + labelOf(el) + '"' : '"' + labelOf(el) + '"'));
    }, true);
    document.addEventListener('change', function (e) {
      var el = e.target;
      if (!el.matches || !el.matches('input, select, textarea') || el.type === 'file' || el.id === 'rec-consent') return;
      noteGap();
      var lbl = el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.id || el.tagName;
      var v = el.tagName === 'SELECT' ? (el.options[el.selectedIndex] || {}).text : el.value;
      v = String(v || '').replace(/\s+/g, ' ');
      Log.add('Nhập [' + where(el) + '] ' + lbl + ' = "' + (v.length > 50 ? v.slice(0, 50) + '…' : v) + '"');
    }, true);
  }

  function boot() {
    trackClicks();
    $('screen') && null;
    // vẽ lại màn app rồi cập nhật hướng dẫn (trạng thái nút "Thử ngay", nút tua giờ đã dùng)
    S.onChange = function () { render(); Tour.render(); };
    $('j-tour').addEventListener('click', function () { Tour.show(); });
    Log.onAdd = function (it) { if (cur.log) logLine(it); };
    $('j-tonight').addEventListener('click', function () { S.jumpTo(DATA.TONIGHT); });
    $('j-fri').addEventListener('click', function () { S.jumpTo(DATA.FRIDAY); });
    $('j-reset').addEventListener('click', function () { S.reset(); showLog(cur.log); });
    $('j-menu').addEventListener('click', function () { select(null); });
    document.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        // đã tick "ghi âm buổi test" ở màn chọn: bật ghi âm ngay trong cú bấm này (trình duyệt chỉ cho bật micro từ cú bấm)
        var c = $('rec-consent');
        if (c && c.checked && !Rec.on) Rec.start();
        select(b.getAttribute('data-pick'));
      });
    });
    window.addEventListener('hashchange', apply);
    window.addEventListener('resize', fit);
    Mic.init();
    Tour.init();
    Rec.paint();
    AI.getSample();
    apply();
    fit();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
