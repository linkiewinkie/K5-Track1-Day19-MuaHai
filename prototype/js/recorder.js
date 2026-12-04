/* Ghi âm buổi test, để sau đối chiếu với nhật ký thao tác và biết người thử vướng ở đâu.
   Hai đường, cái nào chạy được thì dùng:
   - Lời nói thành chữ (claude.use("dictation"), trên Artifact): mỗi câu người thử nói được chèn vào nhật ký, đúng giờ,
     xen giữa các cú bấm. Đây là đường chính để tìm chỗ vướng.
   - Âm thanh thật (MediaRecorder), nếu trình duyệt cho phép: tải về thành file khi dừng.
   Chỉ bật sau khi người điều phối xác nhận đã xin phép. Khi đang ghi, khung điện thoại hiện chấm đỏ "Đang ghi âm"
   để người thử luôn biết. Không gửi bản ghi đi đâu: chỉ nằm trong trang cho tới khi người điều phối bấm tải về. */
window.Rec = {
  on: false,          // buổi ghi đang chạy
  owns: false,        // đang giữ luồng dictation
  listening: false,
  stopping: false,
  pending: 0,         // số đường đang chờ bật
  media: null, chunks: [], audio: null, audioExt: 'webm',
  t0: 0, timer: null, partialText: '', asking: false, lines: 0,

  dur: function () {
    var s = Math.max(0, Math.round((Date.now() - Rec.t0) / 1000));
    return Math.floor(s / 60) + ':' + U.p2(s % 60);
  },

  /* Gọi thẳng trong cú click (dictation.start() phải chạy đồng bộ trong cú click). */
  start: function () {
    if (Rec.on) return;
    if (Mic.on) Mic.stop();
    Rec.on = true; Rec.stopping = false; Rec.t0 = Date.now(); Rec.audio = null; Rec.chunks = []; Rec.pending = 0; Rec.lines = 0;
    Rec.asking = false;
    Log.add('Bắt đầu ghi âm buổi test (người điều phối xác nhận đã xin phép người thử)');

    if (Mic.api && !Mic.denied) {
      Rec.owns = true; Rec.pending++;
      var p;
      try { p = Mic.api.start(); } catch (e) { p = Promise.reject(e); }
      p.then(function () { Rec.pending--; Rec.paint(); }, function (err) {
        Rec.pending--; Rec.owns = false; Rec.listening = false;
        var c = err && err.code;
        if (c === 'not_granted') Mic.denied = true;
        Log.add('Không chuyển được lời nói thành chữ (' + (c || 'lỗi') + ')');
        Rec.check(); Rec.paint();
      });
    }
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) {
      Rec.pending++;
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        Rec.pending--;
        if (!Rec.on) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
        var mr;
        try { mr = new MediaRecorder(stream); } catch (e) { stream.getTracks().forEach(function (t) { t.stop(); }); Rec.check(); return; }
        Rec.media = mr;
        Rec.audioExt = /mp4/.test(mr.mimeType || '') ? 'mp4' : 'webm';
        mr.ondataavailable = function (e) { if (e.data && e.data.size) Rec.chunks.push(e.data); };
        mr.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          if (Rec.chunks.length) Rec.audio = new Blob(Rec.chunks, { type: mr.mimeType || 'audio/webm' });
          Rec.media = null;
          Rec.paint();
        };
        mr.start(1000);
        Log.add('Đang ghi cả âm thanh');
        Rec.paint();
      }, function (err) {
        Rec.pending--;
        Log.add('Trang này không ghi được âm thanh (' + ((err && err.name) || 'lỗi') + ')');
        Rec.check(); Rec.paint();
      });
    }
    if (!Rec.pending) { Rec.check(); }
    clearInterval(Rec.timer);
    Rec.timer = setInterval(Rec.paint, 1000);
    Rec.paint();
  },

  // cả hai đường đều không chạy thì tắt và báo
  check: function () {
    if (!Rec.on || Rec.pending > 0 || Rec.owns || Rec.media) return;
    Rec.on = false; clearInterval(Rec.timer);
    Log.add('Không ghi âm được trên trình duyệt này. Cột "trong bản ghi" của nhật ký vẫn tính từ lúc bấm ghi âm, dùng được với bản ghi bằng điện thoại bật cùng lúc');
    Toast.show('Không ghi âm được ở đây. Hãy ghi âm bằng điện thoại, bật cùng lúc với nút này.');
    Rec.paint();
  },

  // bật lại phần lời nói thành chữ sau khi bị ngắt (ví dụ chuyển tab). Phải gọi trong cú click.
  resume: function () {
    if (!Rec.on || Rec.owns || !Mic.api || Mic.denied) return;
    Rec.owns = true;
    var p;
    try { p = Mic.api.start(); } catch (e) { p = Promise.reject(e); }
    Log.add('Bật lại lời nói thành chữ');
    p.catch(function (err) { Rec.owns = false; Log.add('Không bật lại được (' + ((err && err.code) || 'lỗi') + ')'); Rec.paint(); });
    Rec.paint();
  },

  stop: function () {
    if (!Rec.on) return;
    Rec.stopping = true;
    if (Rec.owns && Mic.api) Mic.api.stop().catch(function () {});
    if (Rec.media && Rec.media.state !== 'inactive') Rec.media.stop();
    if (Rec.partialText) { Rec.final(Rec.partialText); Rec.partialText = ''; }
    Log.add('Dừng ghi âm (dài ' + Rec.dur() + ', ' + Rec.lines + ' câu nói được ghi thành chữ)');
    Rec.on = false; Rec.owns = false; Rec.listening = false;
    clearInterval(Rec.timer);
    Rec.paint();
  },

  /* ----- nhận từ luồng dictation (Mic chuyển sang khi Rec đang giữ luồng) ----- */
  partial: function (text) { Rec.partialText = text; Rec.paintLive(); },
  final: function (text) {
    text = String(text || '').trim();
    Rec.partialText = '';
    if (!text) return;
    Rec.lines++;
    // đang bấm micro trong app thì câu này là nội dung đọc vào ghi chú
    Log.add((Mic.on && Mic.mode === 'shared' ? 'Người thử đọc vào ghi chú: "' : 'Người thử nói: "') + text + '"');
    Rec.paintLive();
  },
  state: function (e) {
    if (e.state === 'listening') { Rec.listening = true; }
    if (e.state === 'idle') {
      Rec.listening = false;
      if (Rec.owns && !Rec.stopping) Log.add('Lời nói thành chữ bị ngắt (' + (e.reason || 'không rõ') + ')');
      Rec.owns = false;
    }
    Rec.paint();
  },

  /* ----- tải về ----- */
  save: async function (filename, data) {
    try {
      var dl = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('downloads') : null;
      if (dl) { await dl.save({ filename: filename, data: data }); Toast.show('Đã tải ' + filename); return; }
    } catch (err) {
      if (err && err.code === 'declined') return;
      if (err && err.code !== 'unavailable' && err.code !== 'not_granted') { Toast.show('Chưa tải được (' + err.code + ')'); return; }
    }
    // chạy cục bộ: tải bằng link thường
    var blob = data instanceof Blob ? data : new Blob([data], { type: 'text/plain;charset=utf-8' });
    var a = h('a', { href: URL.createObjectURL(blob), download: filename });
    document.body.append(a); a.click(); a.remove();
  },
  stamp: function () {
    var d = new Date();
    return d.getFullYear() + U.p2(d.getMonth() + 1) + U.p2(d.getDate()) + '-' + U.p2(d.getHours()) + U.p2(d.getMinutes());
  },
  /* Mỗi dòng có cột "trong bản ghi": phút:giây tính từ lúc bắt đầu ghi âm gần nhất trước nó,
     để mở file ghi âm và tua đúng đoạn người thử vướng. */
  logText: function () {
    var out = ['Nhật ký buổi test – Gom việc từ ghi chú', 'Tải lúc ' + new Date().toLocaleString('vi-VN'),
      'Cột: giờ thật · trong bản ghi (phút:giây) · giờ giả lập · sự việc', ''];
    var zero = null;
    Log.items.forEach(function (it) {
      if (/^Bắt đầu ghi âm buổi test/.test(it.text)) zero = it.real;
      var r = it.real;
      var off = '--:--';
      if (zero) { var s = Math.max(0, Math.round((r - zero) / 1000)); off = U.p2(Math.floor(s / 60)) + ':' + U.p2(s % 60); }
      out.push(U.p2(r.getHours()) + ':' + U.p2(r.getMinutes()) + ':' + U.p2(r.getSeconds()) + ' · ' + off + ' · ' + (it.sim ? U.time(it.sim) : '--:--') + ' · ' + it.text);
    });
    return out.join('\n') + '\n';
  },
  saveLog: function () { Log.add('Tải nhật ký'); Rec.save('nhat-ky-buoi-test-' + Rec.stamp() + '.txt', Rec.logText()); },
  saveAudio: function () { if (Rec.audio) Rec.save('ghi-am-buoi-test-' + Rec.stamp() + '.' + Rec.audioExt, Rec.audio); },

  /* ----- vẽ ----- */
  paintLive: function () {
    var live = document.getElementById('rec-live');
    if (live) live.textContent = Rec.partialText ? '… ' + Rec.partialText : '';
  },
  paint: function () {
    var sb = document.getElementById('sb-rec');
    if (sb) sb.hidden = !Rec.on;
    var box = document.getElementById('rec-box');
    if (!box) return;
    box.replaceChildren();
    if (Rec.on) {
      var what = [];
      if (Rec.owns) what.push(Rec.listening ? 'lời nói → chữ' : 'đang bật lời nói → chữ…');
      if (Rec.media) what.push('âm thanh');
      box.append(
        h('div', { class: 'rec-now' }, h('span', { class: 'rec-dot', 'aria-hidden': 'true' }), 'Đang ghi âm ' + Rec.dur()),
        h('div', { class: 'rec-sub' }, what.length ? 'Đang ghi: ' + what.join(' + ') + ' · ' + Rec.lines + ' câu' : 'Đang bật…'),
        h('div', { id: 'rec-live', class: 'rec-live' }),
        !Rec.owns && Mic.api && !Mic.denied ? h('button', { type: 'button', class: 'btn', onclick: Rec.resume }, 'Bật lại lời nói → chữ') : null,
        h('button', { type: 'button', class: 'btn', onclick: Rec.stop }, 'Dừng ghi âm'));
      Rec.paintLive();
    } else if (Rec.asking) {
      box.append(
        h('div', { class: 'rec-sub' }, 'Đã xin phép người thử ghi âm chưa?'),
        h('button', { type: 'button', class: 'btn primary', onclick: Rec.start }, 'Đã xin phép, bắt đầu ghi'),
        h('button', { type: 'button', class: 'btn', onclick: function () { Rec.asking = false; Rec.paint(); } }, 'Huỷ'));
    } else {
      box.append(h('button', { type: 'button', class: 'btn', onclick: function () { Rec.asking = true; Rec.paint(); } }, h('span', { class: 'rec-dot off', 'aria-hidden': 'true' }), 'Ghi âm buổi test'));
    }
    box.append(h('button', { type: 'button', class: 'btn', onclick: Rec.saveLog }, 'Tải nhật ký'));
    if (Rec.audio && !Rec.on) {
      box.append(h('button', { type: 'button', class: 'btn primary', onclick: Rec.saveAudio }, 'Tải bản ghi âm'),
        h('div', { class: 'rec-sub' }, 'Tải bản ghi âm và nhật ký trước khi tải lại trang, nếu không sẽ mất.'));
    }
  }
};
