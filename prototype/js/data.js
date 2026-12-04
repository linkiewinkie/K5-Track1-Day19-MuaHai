/* Dữ liệu mẫu dùng chung cho A/B/C. Mỗi dòng ghi chú có id dạng "n1.l3". */
(function () {
  function mk(id, o) {
    o.id = id;
    o.lines = o.lines.map(function (t, i) { return { id: id + '.l' + (i + 1), text: t }; });
    return o;
  }

  window.DATA = {
    // Thứ Tư 02/12/2026 16:45
    START: new Date(2026, 11, 2, 16, 45),
    TONIGHT: new Date(2026, 11, 2, 21, 0),
    FRIDAY: new Date(2026, 11, 4, 15, 0),
    THU_MORNING: new Date(2026, 11, 3, 8, 0),

    lists: [
      { id: 'pm', name: 'Đồ án PM' },
      { id: 'study', name: 'Học tập' },
      { id: 'personal', name: 'Cá nhân' }
    ],

    notes: [
      mk('n1', {
        title: 'Họp nhóm môn PM', at: new Date(2026, 11, 2, 9, 12), list: 'pm', kind: 'text',
        lines: [
          'Chốt hướng đề tài: app ghi chú',
          'Thu làm phần khảo sát',
          'Nộp báo cáo nhóm trước 17:00 thứ Sáu',
          'Tuần sau mời mentor góp ý'
        ]
      }),
      mk('n2', {
        title: 'Chụp bảng', at: new Date(2026, 11, 2, 10, 30), list: 'pm', kind: 'photo',
        lines: ['In tài liệu thuyết trình', 'Mua giấy A4']
      }),
      mk('n3', {
        title: 'Ghi âm', at: new Date(2026, 11, 2, 14, 5), list: 'pm', kind: 'audio', duration: '0:06',
        lines: ['Mai trước buổi họp, gửi bản prototype cho các bạn xem.']
      }),
      mk('n4', {
        title: 'Bài giảng JTBD', at: new Date(2026, 11, 2, 13, 0), list: 'study', kind: 'text',
        lines: [
          'Jobs To Be Done: khách hàng "thuê" sản phẩm để xong một công việc trong đời sống.',
          'Một job có ba lớp: chức năng, cảm xúc, xã hội.',
          'Đối thủ thật của sản phẩm là cách người dùng đang tự xoay xở.',
          'Câu hỏi phỏng vấn tốt: lần gần nhất bạn gặp vấn đề này là khi nào, bạn đã làm gì?'
        ]
      }),
      mk('n5', {
        title: 'Ghi nhanh', at: new Date(2026, 11, 2, 16, 40), list: 'personal', kind: 'text',
        lines: ['nhớ nộp bc nhóm t6']
      }),
      mk('n6', {
        title: 'SĐT phòng đào tạo', at: new Date(2026, 11, 2, 11, 20), list: 'personal', kind: 'text',
        lines: ['Phòng đào tạo: 028 3822 1234', 'Giờ làm việc: 8:00 – 16:30, thứ Hai đến thứ Sáu']
      }),
      mk('n7', {
        title: 'Mật khẩu wifi', at: new Date(2026, 11, 2, 8, 5), list: 'personal', kind: 'text', locked: true,
        lines: ['Mạng: Linh_5G', 'Mật khẩu: không hiển thị trong bản demo']
      })
    ],

    // Bản chữ mẫu khi không có micro thật
    DEMO_TRANSCRIPT: 'Gọi cho thầy hướng dẫn lúc 9 giờ sáng mai.',
    // Chữ nhận dạng mẫu khi người dùng chọn ảnh (app chưa đọc ảnh thật)
    DEMO_OCR: ['Mua 2 bình nước lọc cho phòng họp', 'Nộp phiếu đăng ký thi trước thứ Sáu'],
    DEFAULT_REMIND: 120,
    ORIGINAL_IDS: {}
  };
  DATA.notes.forEach(function (n) { n.lines.forEach(function (l) { DATA.ORIGINAL_IDS[l.id] = 1; }); });
})();
