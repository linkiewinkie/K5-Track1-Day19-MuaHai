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
    showLog(false);
    // đổi phương án thì giữ ghi chú; lần mở đầu tiên (chưa có ghi chú) thì nạp dữ liệu mẫu
    S.reset(opt, { keepData: S.notes.length > 0 });
    showLog(log);
    fit();
  }
  function showChooser() {
    cur.opt = null;
    document.body.setAttribute('data-view', 'chooser');
    S.epoch++;
    document.title = 'Gom việc từ ghi chú';
  }
  function apply() {
    var p = parseLocation();
    if (p.opt === cur.opt && p.log === cur.log) return;
    if (p.opt) startOption(p.opt, p.log); else showChooser();
  }
  function select(opt) {
    try { location.hash = opt ? '#' + opt : ''; } catch (e) {}
    if (opt) { if (cur.opt !== opt) startOption(opt, false); } else showChooser();
  }
  window.Main = { select: select };

  function boot() {
    $('screen') && null;
    S.onChange = render;
    Log.onAdd = function (it) { if (cur.log) logLine(it); };
    $('j-tonight').addEventListener('click', function () { S.jumpTo(DATA.TONIGHT); });
    $('j-fri').addEventListener('click', function () { S.jumpTo(DATA.FRIDAY); });
    $('j-reset').addEventListener('click', function () { S.reset(); showLog(cur.log); });
    $('j-menu').addEventListener('click', function () { select(null); });
    document.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () { select(b.getAttribute('data-pick')); });
    });
    window.addEventListener('hashchange', apply);
    window.addEventListener('resize', fit);
    Mic.init();
    AI.getSample();
    apply();
    fit();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
