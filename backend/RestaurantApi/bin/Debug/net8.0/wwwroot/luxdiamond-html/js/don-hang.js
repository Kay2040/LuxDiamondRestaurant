var oDatBan = document.getElementById('ds-dat-ban');
var oDonMon = document.getElementById('ds-don-mon');
var NHAN_TRANG_THAI = {
  Pending: ['Chờ xác nhận', 'warn'],
  Confirmed: ['Đã xác nhận', 'info'],
  Preparing: ['Đang chế biến', 'warn'],
  Served: ['Đã phục vụ', 'info'],
  Completed: ['Hoàn thành', 'ok'],
  Cancelled: ['Đã hủy', 'muted'],
  Rejected: ['Bị từ chối', 'muted']
};
var BUOC_DON = ['Pending', 'Confirmed', 'Preparing', 'Served', 'Completed'];
var NHAN_BUOC = ['Chờ xác nhận', 'Đã xác nhận', 'Đang chế biến', 'Đã phục vụ', 'Hoàn thành'];
var danhGiaTheoDon = {};

function dinhDangTien(so) { return Number(so).toLocaleString('vi-VN') + ' ₫'; }
function dinhDangGio(chuoi) {
  var d = new Date(chuoi);
  return d.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}
function taoHuyHieu(status) {
  var nhan = NHAN_TRANG_THAI[status] || [status, 'muted'];
  var o = document.createElement('span');
  o.className = 'status tone-' + nhan[1];
  o.textContent = nhan[0];
  return o;
}
function nut(chu, hanhDong) {
  var o = document.createElement('button');
  o.type = 'button';
  o.className = 'btn btn-ghost btn-sm';
  o.textContent = chu;
  o.addEventListener('click', hanhDong);
  return o;
}
function taoQrMoPhong(maQr) {
  var khuVuc = document.createElement('section');
  khuVuc.className = 'demo-payment-qr';
  var hinh = document.createElement('img');
  hinh.alt = 'Mã QR thanh toán mô phỏng, không dùng để chuyển tiền';
  hinh.src = maQr;
  var thongTin = document.createElement('div');
  var tieuDe = document.createElement('strong');
  tieuDe.textContent = 'Mã QR thanh toán mô phỏng';
  var ghiChu = document.createElement('p');
  ghiChu.className = 'muted';
  ghiChu.textContent = 'Mã ngẫu nhiên để thử nghiệm. Quét mã không chuyển tiền và không xác nhận thanh toán.';
  hinh.addEventListener('error', function () {
    ghiChu.textContent = 'Không thể hiển thị mã QR cho đơn này. Vui lòng tải lại trang.';
    ghiChu.className = 'notice error';
  });
  thongTin.appendChild(tieuDe);
  thongTin.appendChild(ghiChu);
  khuVuc.appendChild(hinh);
  khuVuc.appendChild(thongTin);
  return khuVuc;
}
function hienTrong(o, chu) {
  o.innerHTML = '';
  var p = document.createElement('p');
  p.className = 'notice';
  p.textContent = chu;
  o.appendChild(p);
}

function veKhuDanhGia(don, mon, dong) {
  if (don.status !== 'Completed') return;
  dong.classList.add('review-order-item');
  var khuVuc = document.createElement('div');
  khuVuc.className = 'review-entry';
  var danhGia = (danhGiaTheoDon[don.id] || []).filter(function (r) {
    return r.menuItemId === mon.menuItemId;
  })[0];
  if (danhGia) {
    var daDanhGia = document.createElement('p');
    daDanhGia.className = 'dish-rating';
    daDanhGia.textContent = 'Bạn đã đánh giá: ' + '★'.repeat(danhGia.rating) + ' (' + danhGia.rating + '/5)';
    khuVuc.appendChild(daDanhGia);
    if (danhGia.comment) {
      var nhanXet = document.createElement('p');
      nhanXet.className = 'muted';
      nhanXet.textContent = danhGia.comment;
      khuVuc.appendChild(nhanXet);
    }
  } else {
    var nutDanhGia = nut('Đánh giá món', function () {
      nutDanhGia.remove();
      var form = document.createElement('form');
      form.className = 'review-form';
      var nhanDiem = document.createElement('label');
      nhanDiem.className = 'field';
      nhanDiem.textContent = 'Điểm đánh giá';
      var diem = document.createElement('select');
      diem.required = true;
      [5, 4, 3, 2, 1].forEach(function (giaTri) {
        diem.appendChild(new Option(giaTri + ' sao', String(giaTri)));
      });
      nhanDiem.appendChild(diem);
      var nhanBinhLuan = document.createElement('label');
      nhanBinhLuan.className = 'field';
      nhanBinhLuan.textContent = 'Nhận xét (không bắt buộc)';
      var binhLuan = document.createElement('textarea');
      binhLuan.maxLength = 500;
      binhLuan.rows = 2;
      nhanBinhLuan.appendChild(binhLuan);
      var nutGui = document.createElement('button');
      nutGui.type = 'submit';
      nutGui.className = 'btn btn-sm';
      nutGui.textContent = 'Gửi đánh giá';
      form.appendChild(nhanDiem);
      form.appendChild(nhanBinhLuan);
      form.appendChild(nutGui);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        nutGui.disabled = true;
        XacThuc.api('/api/reviews/orders/' + don.id + '/menu-items/' + mon.menuItemId, {
          method: 'POST',
          body: { rating: Number(diem.value), comment: binhLuan.value.trim() || null }
        }).then(taiDuLieu).catch(function (loi) {
          alert(loi.message);
          nutGui.disabled = false;
        });
      });
      khuVuc.appendChild(form);
    });
    khuVuc.appendChild(nutDanhGia);
  }
  dong.appendChild(khuVuc);
}

function veDatBan(danhSach) {
  oDatBan.innerHTML = '';
  if (!danhSach.length) {
    hienTrong(oDatBan, 'Quý khách chưa có lượt đặt bàn nào.');
    return;
  }
  danhSach.forEach(function (r) {
    var the = document.createElement('article');
    the.className = 'card order-card';
    var header = document.createElement('header');
    var heading = document.createElement('div');
    var tieuDe = document.createElement('strong');
    tieuDe.textContent = 'Đặt bàn #' + r.id;
    var thoiGian = document.createElement('span');
    thoiGian.className = 'muted';
    thoiGian.textContent = ' · ' + dinhDangGio(r.startTime);
    heading.appendChild(tieuDe);
    heading.appendChild(thoiGian);
    header.appendChild(heading);
    header.appendChild(taoHuyHieu(r.status));
    var chiTiet = document.createElement('p');
    chiTiet.className = 'muted';
    chiTiet.textContent = r.guestCount + ' khách · Bàn ' + r.tableName + ' · ' + r.area;
    the.appendChild(header);
    the.appendChild(chiTiet);
    if (r.note) {
      var ghiChu = document.createElement('p');
      ghiChu.className = 'muted';
      ghiChu.textContent = 'Ghi chú: ' + r.note;
      the.appendChild(ghiChu);
    }
    if ((r.status === 'Pending' || r.status === 'Confirmed') && new Date(r.startTime).getTime() > Date.now()) {
      var actions = document.createElement('div');
      actions.className = 'row-actions';
      actions.appendChild(nut('Hủy đặt bàn', function () {
        if (!confirm('Hủy lượt đặt bàn #' + r.id + '?')) return;
        XacThuc.api('/api/reservations/' + r.id + '/cancel', { method: 'PATCH' })
          .then(taiDuLieu).catch(function (loi) { alert(loi.message); });
      }));
      the.appendChild(actions);
    }
    oDatBan.appendChild(the);
  });
}

function veDonMon(danhSach) {
  oDonMon.innerHTML = '';
  if (!danhSach.length) {
    hienTrong(oDonMon, 'Quý khách chưa có đơn món nào.');
    return;
  }
  danhSach.forEach(function (don) {
    var the = document.createElement('article');
    the.className = 'card order-card';
    var header = document.createElement('header');
    var heading = document.createElement('div');
    var tieuDe = document.createElement('strong');
    tieuDe.textContent = 'Đơn món #' + don.id;
    var thongTin = document.createElement('span');
    thongTin.className = 'muted';
    var noiNhan = don.type === 'DineIn' ? 'Tại chỗ, bàn ' + don.tableName :
      don.type === 'Delivery' ? 'Giao hàng: ' + don.deliveryAddress : 'Mang đi';
    thongTin.textContent = ' · ' + dinhDangGio(don.createdAt) + ' · ' + noiNhan;
    heading.appendChild(tieuDe);
    heading.appendChild(thongTin);
    header.appendChild(heading);
    header.appendChild(taoHuyHieu(don.status));
    the.appendChild(header);

    var viTri = BUOC_DON.indexOf(don.status);
    if (viTri !== -1) {
      var stepper = document.createElement('ol');
      stepper.className = 'stepper';
      NHAN_BUOC.forEach(function (label, i) {
        var li = document.createElement('li');
        li.textContent = label;
        if (i <= viTri) li.className = 'done';
        stepper.appendChild(li);
      });
      the.appendChild(stepper);
    }

    var items = document.createElement('ul');
    items.className = 'order-items';
    don.items.forEach(function (item) {
      var li = document.createElement('li');
      var ten = document.createElement('span');
      ten.textContent = item.quantity + ' × ' + item.name;
      var gia = document.createElement('span');
      gia.textContent = dinhDangTien(item.unitPrice * item.quantity);
      var thongTinMon = document.createElement('div');
      thongTinMon.className = 'order-item-summary';
      thongTinMon.appendChild(ten);
      thongTinMon.appendChild(gia);
      li.appendChild(thongTinMon);
      veKhuDanhGia(don, item, li);
      items.appendChild(li);
    });
    the.appendChild(items);
    if (don.note) {
      var ghiChu = document.createElement('p');
      ghiChu.className = 'muted';
      ghiChu.textContent = 'Ghi chú: ' + don.note;
      the.appendChild(ghiChu);
    }
    var footer = document.createElement('footer');
    var thanhToan = document.createElement('span');
    thanhToan.className = 'muted';
    thanhToan.textContent = (don.paymentMethod === 'Online' ? 'Thanh toán online' : 'Thanh toán trực tiếp') +
      ' · ' + (don.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Chưa thanh toán') +
      (don.paymentMethod === 'Online' ? ' · mô phỏng, không phát sinh giao dịch thật' : '') +
      (don.promoCode ? ' · mã ' + don.promoCode : '');
    var tong = document.createElement('strong');
    tong.className = 'price price-lg';
    tong.textContent = dinhDangTien(don.total);
    footer.appendChild(thanhToan);
    footer.appendChild(tong);
    the.appendChild(footer);

    var actions = document.createElement('div');
    actions.className = 'row-actions';
    if (don.paymentMethod === 'Online' && don.paymentStatus !== 'Paid' && don.status !== 'Cancelled') {
      if (don.demoPaymentQr) the.appendChild(taoQrMoPhong(don.demoPaymentQr));
      actions.appendChild(nut('Mô phỏng thanh toán thành công', function () {
        if (!confirm('Xác nhận mô phỏng thanh toán cho đơn #' + don.id + '? Không có giao dịch tiền thật.')) return;
        XacThuc.api('/api/orders/' + don.id + '/simulate-payment', { method: 'POST' })
          .then(taiDuLieu).catch(function (loi) { alert(loi.message); });
      }));
    }
    if (don.status === 'Pending' && don.paymentStatus !== 'Paid') {
      actions.appendChild(nut('Hủy đơn', function () {
        if (!confirm('Hủy đơn món #' + don.id + '?')) return;
        XacThuc.api('/api/orders/' + don.id + '/cancel', { method: 'PATCH' })
          .then(taiDuLieu).catch(function (loi) { alert(loi.message); });
      }));
    }
    if (actions.childNodes.length) {
      the.appendChild(actions);
    }
    oDonMon.appendChild(the);
  });
}

function taiDuLieu() {
  if (!XacThuc.layNguoiDung()) return Promise.resolve();
  return Promise.all([
    XacThuc.api('/api/reservations/mine'),
    XacThuc.api('/api/orders/mine')
  ]).then(function (ketQua) {
    var cacDon = ketQua[1];
    return Promise.all(cacDon.map(function (don) {
      return don.status === 'Completed'
        ? XacThuc.api('/api/reviews/mine?orderId=' + don.id)
        : Promise.resolve([]);
    })).then(function (cacDanhGia) {
      danhGiaTheoDon = {};
      cacDon.forEach(function (don, index) { danhGiaTheoDon[don.id] = cacDanhGia[index]; });
      veDatBan(ketQua[0]);
      veDonMon(cacDon);
    });
  }).catch(function (loi) {
    hienTrong(oDatBan, loi.message);
    hienTrong(oDonMon, loi.message);
  });
}

XacThuc.sanSang.then(taiDuLieu);
