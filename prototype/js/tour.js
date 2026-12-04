/* Hướng dẫn ngay trên màn hình điện thoại: làm tối phần còn lại, tô sáng đúng chỗ cần bấm, kèm một bong bóng chữ ngắn.
   Người dùng bấm thẳng vào chỗ được tô sáng; bước tự chuyển khi họ làm xong (done). Nút "Bỏ qua bước" luôn có để không bị kẹt.
   Chỗ cần bấm nằm ngoài điện thoại (nút tua giờ) thì viền sáng ngay nút đó, bong bóng nằm giữa màn hình.
   Tự mở lần đầu vào mỗi phương án. Nút "Hướng dẫn" ở khung bên mở lại. Chỉ lưu trong bộ nhớ trang. */
window.Tour = (function () {
  var seen = {};
  var open = false, idx = 0, opt = null, steps = [];
  var revealedFor = -1, rendering = false, raf = 0;
  var held = -1;          // bước người dùng vừa bấm "Quay lại" tới: không tự nhảy tiếp dù việc của bước đó đã làm rồi

  function $(id) { return document.getElementById(id); }
  function phoneQ(sel) { return document.querySelector('#phone ' + sel); }
  function top() { return S.top(); }
  function onScreen(n) { return top().name === n; }

  /* ghi chú mới nhất do người dùng tạo trong phiên (id > 100) */
  function lastUserNote() {
    var best = null;
    S.notes.forEach(function (n) { var k = parseInt(String(n.id).slice(1), 10); if (k > 100 && (!best || k > best.k)) best = { k: k, n: n }; });
    return best && best.n;
  }
  // số ghi chú người dùng đã tạo; lấy mốc khi mở hướng dẫn để biết người thử đã lưu ghi chú mới chưa
  // đếm số lần lưu ghi chú (bọc S.addNote ở init); lấy mốc khi mở hướng dẫn để biết người thử đã lưu ghi chú mới chưa
  var saves = 0, baseNotes = 0;
  function userNoteCount() { return saves; }
  function savedNewNote() { return saves > baseNotes; }
  function sheetOpen() { var s = $('sheets'); return !!s && s.classList.contains('open'); }
  function goHomeIfLost() { var n = top().name; if (n !== 'home' && n !== 'tasks') S.home(); }

  /* ----- các bước dùng chung ----- */
  var SAMPLE_TITLE = 'Đi chợ', SAMPLE_TEXT = '- Cá\n- thịt\n- tôm\n- rau rút';

  var WELCOME = {
    title: 'Chào bạn',
    body: 'Đây là app ghi chú có AI gom việc từ ghi chú. Mình sẽ chỉ từng chỗ cần bấm: phần được tô sáng là chỗ bạn dùng. Đang là Thứ Tư 16:45 (giờ giả lập).'
  };
  var FAB = {
    title: 'Viết ghi chú mới', target: '.screen.home .fab.main', ensure: function () { if (!onScreen('home')) S.home(); },
    body: 'Bấm nút bút này để soạn một ghi chú.', done: function () { return onScreen('compose'); }
  };
  var FILL = {
    title: 'Viết, chụp ảnh hoặc ghi âm', target: ['#c-text', '.screen.compose .dock-btn', '.screen.compose .mic-btn'],
    ensure: function () { if (!onScreen('compose')) S.go('compose', {}); },
    body: 'Có ba cách thêm nội dung: gõ vào ô (mỗi dòng một ý), bấm nút camera để chọn ảnh, hoặc bấm nút micro để ghi âm thành chữ. Để đi nhanh, bấm nút dưới đây để điền sẵn một danh sách đi chợ.',
    action: {
      label: 'Điền danh sách đi chợ mẫu',
      run: function () {
        var c = S.ui.compose; if (!c) return;
        c.title = SAMPLE_TITLE; c.text = SAMPLE_TEXT; c.list = 'personal';
        S.changed();
      }
    },
    // đã gõ nội dung (lúc màn được vẽ lại) hoặc đã lưu xong ghi chú mới: trước đây gõ tay rồi Lưu thì hướng dẫn kẹt ở bước này
    done: function () { return (onScreen('compose') && !!S.ui.compose && S.ui.compose.text.trim().length > 0) || (!onScreen('compose') && savedNewNote()); }
  };
  var SAVE = {
    title: 'Lưu ghi chú', target: '.screen.compose .btn.sm.primary', ensure: function () { if (!onScreen('compose')) S.go('compose', {}); },
    body: 'Bấm Lưu. Ngay sau đó AI đọc ghi chú.', done: function () { return !onScreen('compose'); }
  };
  var TASKS_ROW = {
    title: 'Việc cần làm', target: '.screen.home .results > .row', ensure: goHomeIfLost,
    body: 'Mở Việc cần làm để xem các việc.', done: function () { return onScreen('tasks'); }
  };
  var TONIGHT = {
    title: 'Tua tới tối', target: '#j-tonight', outside: true,
    body: 'Bấm "Tua tới 21:00 tối nay" ở khung bên cạnh điện thoại để xem tổng kết cuối ngày.', done: function () { return S.now >= DATA.TONIGHT; }
  };
  var FRIDAY = {
    title: 'Lời nhắc đến hạn', target: '#j-fri', outside: true,
    body: 'Bấm "Tua tới Thứ Sáu 15:00" để xem lời nhắc khi gần đến hạn.', done: function () { return S.now >= DATA.FRIDAY; }
  };
  var OUTRO = {
    title: 'Xong rồi', target: '#j-menu', outside: true,
    body: 'Bấm "Đổi phương án" để thử cách khác. Ghi chú của bạn được giữ nguyên, chỉ cách duyệt việc thay đổi. Muốn xem lại hướng dẫn, bấm "Hướng dẫn" ở khung bên.',
    last: true
  };

  function banner(title, body, doneFn) {
    return {
      title: title, target: '#banner .btn.primary', body: body, done: doneFn,
      wait: 'Đợi vài giây để thông báo hiện lên rồi bấm Xem. Nếu thông báo đã mất, bấm "Bỏ qua bước".'
    };
  }

  var BY_OPT = {
    a: [
      WELCOME, FAB, FILL, SAVE,
      banner('AI đã đọc xong', 'Sau vài giây có thông báo "Ghi chú mới có việc". Bấm Xem để mở ghi chú.', function () { return onScreen('note'); }),
      {
        title: 'Dòng tô vàng là việc', target: '.screen.note .line.hl',
        ensure: function () { var n = lastUserNote(); if (!onScreen('note') && n) S.go('note', { id: n.id }); },
        body: 'Dòng tô vàng là việc AI tìm thấy. Chạm vào một dòng vàng để tạo việc. Nếu ghi chú là danh sách món (như đi chợ), AI gom thành MỘT việc có checklist.', done: sheetOpen
      },
      {
        title: 'Kiểm tra rồi tạo việc', target: '#sheets .sheet .btn.primary', lit: ['#sheets .sheet'], place: 'above-sheet',
        body: 'Hạn gợi ý và nhắc trước 2 tiếng đã điền sẵn, bạn sửa được. Bấm Tạo việc.',
        done: function () { return S.tasks.some(function (t) { return t.origin === 'accepted'; }); }
      },
      {
        title: 'Dòng đã có việc', target: '.screen.note .line.has-task',
        ensure: function () { var n = lastUserNote(); if (!onScreen('note') && n) S.go('note', { id: n.id }); },
        body: 'Chạm vào dòng đã có việc để xem lời nhắc và nút Sửa. Dòng AI bỏ sót: chạm vào dòng rồi bấm Thêm lời nhắc.', next: true
      },
      TONIGHT,
      banner('Tổng kết hôm nay', 'Lúc 21:00 có thông báo tổng kết. Bấm Xem để duyệt các ghi chú còn lại ngay trong nội dung.', function () { return onScreen('review-a'); }),
      {
        title: 'Duyệt từng ghi chú', target: '.screen.review .review-foot .btn',
        body: 'AI đọc nốt các ghi chú còn lại. Chạm dòng vàng để tạo việc, rồi bấm Ghi chú tiếp. Hết ghi chú thì bấm Xong.',
        done: function () { return !onScreen('review-a'); }
      },
      TASKS_ROW,
      {
        title: 'Đánh dấu xong', target: function () { return phoneQ('.screen.tasks .citem') || phoneQ('.screen.tasks .tick'); },
        ensure: function () { if (!onScreen('tasks')) { S.home(); S.go('tasks'); } },
        body: 'Bấm ô tròn để đánh dấu việc đã xong. Việc dạng danh sách thì tick từng món, tick hết thì việc tự xong.',
        done: function () { return S.tasks.some(function (t) { return t.done || (t.checklist && S.checkedCount(t) > 0); }); }
      },
      FRIDAY, OUTRO
    ],
    b: [
      WELCOME, FAB, FILL, SAVE,
      banner('AI đã đọc xong', 'Sau vài giây có thông báo "Ghi chú mới có việc". Bấm Xem để duyệt việc của ghi chú đó.', function () { return onScreen('review-b'); }),
      {
        title: 'Nhận hay để sau', target: '.screen.review .swipe-btns',
        ensure: function () { var n = lastUserNote(); if (!onScreen('review-b') && n) S.go('review-b', { noteId: n.id }); },
        body: 'Quẹt thẻ sang phải hoặc bấm Nhận để thêm vào Việc cần làm. Quẹt trái hoặc bấm Để sau để cất lại. Bấm Sửa để chỉnh trước khi nhận.',
        done: function () { var n = lastUserNote(); return !!n && S.suggestions.some(function (s) { return s.noteId === n.id && s.status !== 'pending'; }); }
      },
      TONIGHT,
      banner('Tổng kết hôm nay', 'Lúc 21:00 có thông báo tổng kết. Bấm Xem để duyệt các ghi chú còn lại.', function () { return onScreen('review-b') && !top().params.noteId; }),
      {
        title: 'Quẹt các thẻ còn lại', target: '.screen.review .swipe-btns',
        body: 'Quẹt hoặc bấm nút cho từng thẻ. Việc để sau nằm ở mục "Để sau" trong Việc cần làm.', next: true
      },
      TASKS_ROW,
      FRIDAY, OUTRO
    ],
    c: [
      WELCOME, FAB, FILL, SAVE,
      TASKS_ROW,
      {
        title: 'AI đã tự thêm việc', target: function () { var t = phoneQ('.screen.tasks .tcheck'); return t ? t.closest('.trow') : phoneQ('.screen.tasks .trow'); },
        ensure: function () { if (!onScreen('tasks')) { S.home(); S.go('tasks'); } },
        body: 'Bạn không phải duyệt: AI thêm việc ngay khi lưu (nhãn AI). Danh sách đi chợ là một việc có checklist, có hạn gợi ý và nhắc trước 2 tiếng.', next: true
      },
      {
        title: 'Hạn mơ hồ thì hỏi lại', target: '.screen.tasks .review-card',
        ensure: function () { if (!onScreen('tasks')) { S.home(); S.go('tasks'); } },
        body: 'Ghi chú chỉ nói "trước buổi họp" mà không rõ giờ thì AI không đoán. Việc nằm ở đây kèm câu hỏi, và tạm nhắc theo hạn gợi ý cho tới khi bạn chọn hạn.', next: true
      },
      {
        title: 'Bật tắt AI tự động', target: '.screen.tasks .switch',
        ensure: function () { if (!onScreen('tasks')) { S.home(); S.go('tasks'); } },
        body: 'Tắt công tắc này thì AI không tự thêm việc mới nữa.', next: true
      },
      FRIDAY, OUTRO
    ]
  };

  /* ----- vẽ ----- */
  function clearHl() { document.querySelectorAll('.tour-hl').forEach(function (e) { e.classList.remove('tour-hl'); }); }

  /* target: một selector, một hàm trả về phần tử, hoặc mảng các cái đó (tô sáng nhiều chỗ cùng lúc). Trả về mảng phần tử tìm thấy. */
  function resolveAll(st) {
    var list = st.target ? [].concat(st.target) : [];
    var out = [];
    list.forEach(function (t) {
      var el = typeof t === 'function' ? t() : (st.outside ? document.querySelector(t) : phoneQ(t));
      if (el) out.push(el);
    });
    return out;
  }

  /* Lớp tối có khoét lỗ đúng chỗ các mục tiêu (SVG mask), để tô sáng được nhiều chỗ không liền nhau. Markup tĩnh, không chứa chữ người dùng. */
  function dimSvg(W, H, spots) {
    var NS = 'http://www.w3.org/2000/svg';
    function el(tag, attrs) { var e = document.createElementNS(NS, tag); Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
    var svg = el('svg', { class: 'tour-dimsvg', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    var mask = el('mask', { id: 'tour-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H });
    mask.appendChild(el('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }));
    spots.forEach(function (s) { mask.appendChild(el('rect', { x: s.x, y: s.y, width: s.w, height: s.h, rx: 14, fill: '#000' })); });
    var defs = el('defs', {}); defs.appendChild(mask);
    svg.appendChild(defs);
    svg.appendChild(el('rect', { x: 0, y: 0, width: W, height: H, fill: 'rgba(10,10,14,.55)', mask: 'url(#tour-mask)' }));
    return svg;
  }
  function overlaps(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  // đưa mục tiêu vào vùng nhìn thấy của khung cuộn gần nhất (chỉ một lần mỗi bước, để không giành quyền cuộn với người dùng)
  function reveal(el) {
    if (revealedFor === idx) return;
    var box = el.closest('.body, .sheet');
    if (!box) return;
    revealedFor = idx;
    var br = box.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (r.top < br.top + 8 || r.bottom > br.bottom - 90) box.scrollTop += (r.top - br.top) - br.height / 3;
  }

  /* Bấm Tiếp / Bỏ qua bước / Quay lại: chỉ đổi bước, KHÔNG tự chuyển màn (trước đây tự chuyển màn và làm mất
     ghi chú người thử đang gõ). Màn chỉ được chuyển khi người thử tự làm xong một bước (xem draw) hoặc tự bấm
     "Đưa tôi tới đó". */
  function go(i) {
    var back = i < idx;
    idx = Math.max(0, Math.min(steps.length - 1, i));
    held = back ? idx : -1;
    revealedFor = -1;
    render();
  }
  // đang soạn ghi chú dở thì không được rời màn soạn
  function hasDraft() { return onScreen('compose') && !!S.ui.compose && (S.ui.compose.text.trim() || S.ui.compose.title.trim()); }
  function goThere(st) {
    if (!st.ensure || hasDraft()) return;
    Log.add('Hướng dẫn: Đưa tôi tới đó');
    st.ensure();
    render();
  }
  function next() { if (idx >= steps.length - 1) close(); else go(idx + 1); }
  function close() { open = false; Log.add('Đóng hướng dẫn'); render(); }

  function render() {
    if (rendering) return;
    rendering = true;
    try { draw(); } finally { rendering = false; }
  }

  function draw() {
    var layer = $('tour-layer');
    if (!layer) return;
    clearHl();
    if (!open || !opt) { layer.hidden = true; layer.replaceChildren(); return; }

    // bước đã được làm xong thì tự chuyển tiếp
    var guard = steps.length;
    while (guard-- > 0 && idx < steps.length - 1) {
      var cur = steps[idx];
      if (idx === held) break;
      if (cur.done && cur.done()) {
        idx++; revealedFor = -1;
        var nx = steps[idx];
        // bước kế đã xong sẵn thì đi tiếp luôn, không chuyển màn (trước đây quay ngược về màn soạn sau khi Lưu)
        if (nx.done && nx.done()) continue;
        if (nx.ensure && !hasDraft()) nx.ensure();
      } else break;
    }
    var st = steps[idx];
    var els = resolveAll(st);
    var el = els[0] || null;
    layer.hidden = false;

    var lr = layer.getBoundingClientRect();
    var scale = lr.width / (layer.offsetWidth || lr.width) || 1;
    var W = layer.offsetWidth, H = layer.offsetHeight;
    var spots = [];
    if (!st.outside) {
      if (el) reveal(el);
      els.forEach(function (e) {
        var r = e.getBoundingClientRect();
        var pad = 5;
        var x = (r.left - lr.left) / scale - pad, y = (r.top - lr.top) / scale - pad, w = r.width / scale + pad * 2, hh = r.height / scale + pad * 2;
        // chỉ tô khi mục tiêu nằm trong màn hình
        if (r.width > 0 && r.height > 0 && x + w > 0 && y + hh > 0 && x < W && y < H) spots.push({ x: x, y: y, w: w, h: hh });
      });
    } else {
      els.forEach(function (e) { e.classList.add('tour-hl'); });
    }
    var spot = spots[0] || null;
    // vùng chỉ làm sáng, không viền (ví dụ cả cái sheet để người dùng đọc được hạn và lời nhắc điền sẵn)
    var lits = [];
    if (!st.outside && spot) {
      (st.lit || []).forEach(function (sel) {
        var e = phoneQ(sel); if (!e) return;
        var r = e.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) lits.push({ x: (r.left - lr.left) / scale, y: (r.top - lr.top) / scale, w: r.width / scale, h: r.height / scale });
      });
    }

    var lastStep = !!st.last;
    // bước cần người dùng tự làm; nếu đã làm xong (ví dụ vừa Quay lại) thì nút là "Tiếp" chứ không phải "Bỏ qua bước"
    var interactive = !!st.done && !st.next && !st.done();
    var missing = !el && !!st.target && !st.outside;
    var all = steps.length;
    var kids = [];
    if (spots.length) {
      kids.push(dimSvg(W, H, spots.concat(lits)));
      spots.forEach(function (s) {
        kids.push(h('div', { class: 'tour-spot', style: { left: s.x + 'px', top: s.y + 'px', width: s.w + 'px', height: s.h + 'px' } }));
      });
    } else {
      kids.push(h('div', { class: 'tour-dim' }));
    }
    var bubble = h('div', { class: 'tour-bubble' + (spot ? '' : ' center'), role: 'dialog', 'aria-label': 'Hướng dẫn' },
      h('div', { class: 'tour-top' },
        h('span', { class: 'tour-step' }, (idx + 1) + ' / ' + all),
        h('button', { type: 'button', class: 'link tour-skip', onclick: close }, 'Thoát')),
      h('div', { class: 'tour-title' }, st.title),
      h('p', { class: 'tour-p' }, missing && st.wait ? st.wait : st.body),
      missing && !st.wait ? h('p', { class: 'tour-hint' }, 'Chỗ cần bấm chưa có trên màn hình này.') : null,
      missing && st.ensure && !hasDraft() ? h('button', { type: 'button', class: 'btn sm tour-do', onclick: function () { goThere(st); } }, 'Đưa tôi tới đó') : null,
      st.action ? h('button', { type: 'button', class: 'btn sm primary tour-do', onclick: function () { Log.add('Hướng dẫn: ' + st.action.label); st.action.run(); } }, st.action.label) : null,
      h('div', { class: 'tour-nav' },
        h('button', { type: 'button', class: 'btn sm', disabled: idx === 0, onclick: function () { go(idx - 1); } }, 'Quay lại'),
        h('button', { type: 'button', class: 'btn sm' + (interactive || missing ? '' : ' primary'), onclick: next }, lastStep ? 'Xong' : (interactive || missing ? 'Bỏ qua bước' : 'Tiếp'))));
    kids.push(bubble);
    layer.replaceChildren();
    h.append(layer, kids);

    // đặt bong bóng cạnh chỗ được tô sáng
    if (spot) {
      var bw = bubble.offsetWidth, bh = bubble.offsetHeight, gap = 12, m = 12;
      var left = Math.max(m, Math.min(W - bw - m, spot.x + spot.w / 2 - bw / 2));
      // thử đặt dưới, rồi trên mục tiêu đầu tiên; chọn chỗ không che các chỗ được tô sáng khác
      var cands = [spot.y + spot.h + gap, spot.y - gap - bh].map(function (t) { return Math.max(m + 40, Math.min(H - bh - m, t)); });
      var avoid = spots.concat(lits);
      var topPos = null;
      if (st.place === 'above-sheet' && lits.length) {
        // đặt phía trên sheet để không che các ô cần xem; không đủ chỗ thì lên sát đỉnh màn hình
        var sheetTop = lits[0].y;
        var t0 = sheetTop - bh - gap;
        topPos = t0 >= m + 40 ? t0 : m + 40;
        left = Math.max(m, Math.min(W - bw - m, lits[0].x + lits[0].w / 2 - bw / 2));
      }
      cands.forEach(function (t) {
        if (topPos !== null) return;
        var box = { x: left, y: t, w: bw, h: bh };
        if (!avoid.some(function (s) { return overlaps(box, s); })) topPos = t;
      });
      if (topPos === null) {
        // không có chỗ trống cạnh mục tiêu: đặt vào khoảng trống lớn nhất giữa các mục tiêu theo chiều dọc
        var best = null;
        for (var t = m + 40; t <= H - bh - m; t += 8) {
          var bx = { x: left, y: t, w: bw, h: bh };
          if (!avoid.some(function (s) { return overlaps(bx, s); })) { best = t; break; }
        }
        topPos = best !== null ? best : cands[0];
      }
      bubble.style.top = topPos + 'px';
      bubble.style.left = left + 'px';
    }
  }

  function schedule() { if (!open || raf) return; raf = requestAnimationFrame(function () { raf = 0; render(); }); }

  // theo dõi các vùng của app để vẽ lại khi màn đổi, thông báo hiện, sheet mở. Lớp hướng dẫn nằm ngoài các vùng này.
  function watch() {
    var add = S.addNote;
    S.addNote = function () { saves++; return add.apply(S, arguments); };
    var mo = new MutationObserver(schedule);
    ['screen', 'banner', 'sheets', 'toast'].forEach(function (id) {
      var n = $(id); if (n) mo.observe(n, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    });
    var ph = $('phone');
    if (ph) {
      ph.addEventListener('scroll', schedule, true);
      // thông báo và sheet trượt vào có hiệu ứng: đo lại khi xong để khung sáng khớp vị trí cuối
      ph.addEventListener('animationend', schedule, true);
      ph.addEventListener('transitionend', schedule, true);
    }
    window.addEventListener('resize', schedule);
  }

  return {
    init: watch,
    // vào một phương án: tự mở một lần
    enter: function (o) {
      opt = o; steps = BY_OPT[o];
      if (!seen[o]) { seen[o] = true; open = true; baseNotes = userNoteCount(); Log.add('Mở hướng dẫn'); go(0); }
      else { open = false; render(); }
    },
    // mở lại từ đầu (nút "Hướng dẫn")
    // bước đang hiện, để ghi vào nhật ký khi người thử dừng lâu
    status: function () { return open && opt && steps[idx] ? (idx + 1) + '/' + steps.length + ' "' + steps[idx].title + '"' : ''; },
    show: function () { if (!opt) return; open = true; baseNotes = userNoteCount(); Log.add('Mở hướng dẫn'); go(0); },
    leave: function () { opt = null; open = false; render(); },
    render: render
  };
})();
