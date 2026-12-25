/* Dữ liệu BỊA cho mockup. Không lấy gì từ Hub thật. */
window.DATA = (function () {
  var PEOPLE = {
    hung: { name: 'Đặng Quốc Hưng', title: 'Ban Giám đốc', phone: '0900 000 101' },
    son: { name: 'Bùi Thanh Sơn', title: 'Trưởng Phòng Tổ chức Sự kiện', phone: '0900 000 102' },
    diep: { name: 'Lưu Ngọc Diệp', title: 'Trưởng Phòng Cơ sở vật chất', phone: '0900 000 103' },
    khanh: { name: 'Phan Gia Khánh', title: 'Trưởng Phòng Truyền thông', phone: '0900 000 104' },
    yen: { name: 'Đỗ Hải Yến', title: 'Chuyên viên, Phòng Tổ chức Sự kiện', phone: '0900 000 105' },
    kiet: { name: 'Vương Tuấn Kiệt', title: 'Chuyên viên, Phòng Tổ chức Sự kiện', phone: '0900 000 106' },
    thao: { name: 'Mai Phương Thảo', title: 'Chuyên viên, Phòng Tổ chức Sự kiện', phone: '0900 000 107' },
    phuc: { name: 'Lâm Đức Phúc', title: 'Cán bộ hậu cần', phone: '0900 000 108' },
    chau: { name: 'Tạ Minh Châu', title: 'Cộng tác viên hậu cần', phone: '0900 000 109' }
  };

  var ROOT_TITLE = 'Tổ chức Ngày hội Đổi mới sáng tạo 2027';

  /* Phiếu gốc: một phiếu, giao cho 3 trưởng đơn vị (mỗi người một phần) */
  var ROOT = {
    code: 'TA-2026-900100', title: ROOT_TITLE, by: 'hung', created: '10/12/2026', due: '15/01/2027',
    content: 'Tổ chức Ngày hội Đổi mới sáng tạo vào ngày 28/01/2027 tại khuôn viên trường (bịa). Quy mô khoảng 500 người, 20 gian trưng bày.\n\nMỗi đơn vị nộp phương án phần việc của mình trước hạn: chương trình và hậu cần, mặt bằng và thiết bị, truyền thông.',
    files: ['Ke-hoach-khung-ngay-hoi.docx', 'Du-tru-kinh-phi.xlsx'],
    eoffice: { no: '128/TB-MAU', date: '08/12/2026', title: 'Thông báo về việc tổ chức Ngày hội Đổi mới sáng tạo 2027', file: '128-TB-MAU.pdf' }
  };

  /* Phần của 3 trưởng đơn vị trên phiếu gốc */
  var PARTS = [
    { id: 'p-son', code: ROOT.code, who: 'son', unit: 'Chương trình và hậu cần', state: 'progress', due: '15/01/2027', result: null, files: [] },
    { id: 'p-diep', code: ROOT.code, who: 'diep', unit: 'Mặt bằng và thiết bị', state: 'review', due: '22/12/2026', sent: '21/12/2026',
      result: 'Đã chốt sơ đồ 20 gian tại sảnh A và sân trong. Cần thuê thêm 1 máy phát dự phòng và 40 ghế.', files: ['So-do-mat-bang-v2.pdf'] },
    { id: 'p-khanh', code: ROOT.code, who: 'khanh', unit: 'Truyền thông', state: 'late', due: '20/12/2026', result: null, files: [] }
  ];

  /* Phiếu con */
  var KIDS = [
    { code: 'TA-2026-900101', parent: ROOT.code, by: 'son', who: 'yen', state: 'done', due: '19/12/2026', sent: '18/12/2026',
      ask: 'Lập danh sách diễn giả và lịch chương trình buổi sáng.',
      result: 'Đã mời được 4 diễn giả, 3 người xác nhận. Chương trình buổi sáng từ 08:30 đến 11:45, gồm khai mạc, 3 bài tham luận và 1 phiên hỏi đáp.',
      files: ['Lich-chuong-trinh.docx', 'Danh-sach-dien-gia.xlsx'], rounds: [] },
    { code: 'TA-2026-900102', parent: ROOT.code, by: 'son', who: 'kiet', state: 'progress', due: '05/01/2027',
      ask: 'Phụ trách hậu cần: âm thanh, trà nước, bàn ghế cho 500 người.',
      result: null, note: 'Đã đặt được đơn vị âm thanh, đang chờ hai phiếu con bên dưới.', files: ['Bao-gia-am-thanh.pdf'], rounds: [] },
    { code: 'TA-2026-900103', parent: ROOT.code, by: 'son', who: 'thao', state: 'late', due: '22/12/2026',
      ask: 'Lập danh sách khách mời và gửi thư mời đợt 1.',
      result: null, note: 'Đang chờ các đơn vị gửi danh sách.', files: [], rounds: [] },
    { code: 'TA-2026-900104', parent: 'TA-2026-900102', by: 'kiet', who: 'phuc', state: 'rework', due: '28/12/2026', sent: '22/12/2026',
      ask: 'Khảo sát và đặt trà nước, ăn nhẹ giữa giờ cho 500 người. Lấy ít nhất 3 báo giá.',
      result: 'Đã lấy 2 báo giá trà nước, đề xuất chọn đơn vị thứ nhất.', files: ['Bao-gia-tra-nuoc.pdf'],
      rounds: [{ n: 1, by: 'kiet', at: '23/12/2026', text: 'Yêu cầu làm lại: cần đủ 3 báo giá và tính riêng suất ăn chay.' }] },
    { code: 'TA-2026-900105', parent: 'TA-2026-900102', by: 'kiet', who: 'chau', state: 'done', due: '23/12/2026', sent: '23/12/2026',
      ask: 'Kiểm kê bàn ghế hiện có và số cần thuê thêm.',
      result: 'Hiện có 320 ghế, 45 bàn. Cần thuê thêm 180 ghế và 10 bàn.', files: ['Kiem-ke-ban-ghe.xlsx'], rounds: [] }
  ];

  /* Việc đơn lẻ, không thuộc chuỗi (theo vai) */
  var SINGLES = {
    goc: {
      tasks: [
        { code: 'TA-2026-900201', title: 'Phê duyệt lịch trực Tết Dương lịch', step: 'Duyệt kết quả', who: 'diep', due: '29/12/2026', state: 'progress' },
        { code: 'DS-2026-900031', title: 'Tờ trình bổ sung máy chiếu phòng họp mẫu', step: 'Tổng hợp và quyết định', who: 'son', due: '24/12/2026', state: 'late' }
      ],
      requests: [
        { code: 'TA-2026-900201', title: 'Phê duyệt lịch trực Tết Dương lịch', step: 'Duyệt kết quả', who: 'diep', due: '29/12/2026', state: 'progress' },
        { code: 'TA-2026-900180', title: 'Rà soát bảng tên phòng làm việc', step: 'Hoàn thành', who: 'khanh', due: '12/12/2026', state: 'done' }
      ]
    },
    tiep: {
      tasks: [
        { code: 'TA-2026-900210', title: 'Tổng hợp báo cáo sử dụng hội trường quý IV', step: 'Thực hiện', who: 'hung', due: '31/12/2026', state: 'progress' },
        { code: 'IT-2026-900077', title: 'Cấp tài khoản cho cộng tác viên sự kiện', step: 'Phê duyệt', who: 'thao', due: '23/12/2026', state: 'late' }
      ],
      requests: [
        { code: 'IT-2026-900064', title: 'Sửa micro không dây hội trường B', step: 'Hoàn thành', who: 'chau', due: '15/12/2026', state: 'done' }
      ]
    },
    lam: {
      tasks: [
        { code: 'TA-2026-900220', title: 'Sắp xếp kho vật dụng sự kiện', step: 'Thực hiện', who: 'kiet', due: '30/12/2026', state: 'progress' },
        { code: 'TA-2026-900221', title: 'Nộp chứng từ thanh toán tháng 12', step: 'Thực hiện', who: 'son', due: '24/12/2026', state: 'late' }
      ],
      requests: [
        { code: 'IT-2026-900081', title: 'Xin cấp thẻ gửi xe cho đơn vị giao hàng', step: 'Đang xử lý', who: 'chau', due: '29/12/2026', state: 'progress' }
      ]
    }
  };

  var ROLES = {
    goc: { label: 'Người giao gốc', me: 'hung', initials: 'QH' },
    tiep: { label: 'Người giao tiếp', me: 'son', initials: 'TS' },
    lam: { label: 'Người thực hiện', me: 'phuc', initials: 'ĐP' }
  };

  return { PEOPLE: PEOPLE, ROOT: ROOT, PARTS: PARTS, KIDS: KIDS, SINGLES: SINGLES, ROLES: ROLES };
})();
