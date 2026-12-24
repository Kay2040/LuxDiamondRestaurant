var bieuMau = document.getElementById('form-dat-mon');
var cacBuoc = document.querySelectorAll('.buoc');
var oDiaChi = document.getElementById('dm-diachi');
var oDaDat = document.getElementById('don-da-dat');
var hinhThuc = 'taicho';
var thuTu = ['1', '2', '3', '4'];
var buocHienTai = '1';
var banDaChon = null;
var phuongThucThanhToan = 'Online';
var maYeuCauQr = 0;
var maDangDung = null;
var hangThanhVien = null;
var dangGuiDon = false;
var monThucDon = [];

function dinhDangTien(so) { return Number(so).toLocaleString('vi-VN') + ' ₫'; }
function tongDon() {
  return docDon().reduce(function (tong, mon) { return tong + Number(mon.gia) * Number(mon.sl); }, 0);
}

function hienLoi(loi) {
  alert(loi && loi.message ? loi.message : String(loi));
}

function hienBuoc(id) {
  buocHienTai = id;
  cacBuoc.forEach(function (buoc) { buoc.style.display = buoc.id === 'buoc-' + id ? 'block' : 'none'; });
  var viTri = thuTu.indexOf(id);
  document.querySelectorAll('#cac-buoc li').forEach(function (li) {
    var i = thuTu.indexOf(li.dataset.buoc);
    li.className = i === viTri ? 'active' : i !== -1 && i < viTri ? 'done' : '';
  });
  if (id === '2') napBan();
  if (id === '3') veMon();
  if (id === '4') {
    taoTomTat();
    capNhatQrThanhToan();
  }
}

function capNhatQrThanhToan() {
  var khoiQr = document.getElementById('khoi-qr-thanh-toan');
  if (!khoiQr) return;
  khoiQr.hidden = phuongThucThanhToan !== 'Online';
  var yeuCau = ++maYeuCauQr;
  if (khoiQr.hidden) return;

  var hinhQr = document.getElementById('qr-thanh-toan');
  var trangThaiQr = document.getElementById('qr-thanh-toan-trang-thai');
  hinhQr.removeAttribute('src');
  trangThaiQr.className = 'muted';
  trangThaiQr.textContent = 'Đang tạo mã QR thử nghiệm...';
  XacThuc.api('/api/orders/demo-payment-qr', { cache: 'no-store' }).then(function (ketQua) {
    if (yeuCau !== maYeuCauQr || phuongThucThanhToan !== 'Online') return;
    hinhQr.src = ketQua.qrCode;
    trangThaiQr.textContent = 'Mã QR mô phỏng ngẫu nhiên; quét mã không chuyển tiền và không xác nhận thanh toán.';
  }).catch(function (loi) {
    if (yeuCau !== maYeuCauQr) return;
    trangThaiQr.className = 'notice error';
    trangThaiQr.textContent = 'Không thể tạo mã QR: ' + loi.message;
  });
}

function kiemTraBuoc() {
  if (buocHienTai === '1') return bieuMau.reportValidity();
  if (buocHienTai === '2' && !banDaChon) {
    alert('Vui lòng chọn một bàn.');
    return false;
  }
  if (buocHienTai === '3' && docDon().length === 0) {
    alert('Vui lòng chọn ít nhất một món.');
    return false;
  }
  return true;
}

document.querySelectorAll('[data-huong]').forEach(function (nut) {
  nut.addEventListener('click', function () {
    var i = thuTu.indexOf(buocHienTai);
    if (nut.dataset.huong === 'lui') return hienBuoc(thuTu[i - 1]);
    if (kiemTraBuoc()) hienBuoc(thuTu[i + 1]);
  });
});

function capNhatHinhThuc() {
  var giao = hinhThuc === 'giao';
  document.getElementById('khoi-diachi').style.display = giao ? '' : 'none';
  oDiaChi.required = giao;
  oDiaChi.disabled = !giao;
  document.getElementById('muc-ban').style.display = hinhThuc === 'taicho' ? '' : 'none';
  thuTu = hinhThuc === 'taicho' ? ['1', '2', '3', '4'] : ['1', '3', '4'];
  banDaChon = null;
}

document.querySelectorAll('.choice[data-hinh]').forEach(function (nut) {
  nut.addEventListener('click', function () {
    document.querySelectorAll('.choice[data-hinh]').forEach(function (n) { n.classList.remove('on'); });
    nut.classList.add('on');
    hinhThuc = nut.dataset.hinh;
    capNhatHinhThuc();
  });
});

function napBan() {
  var khoi = document.querySelector('#buoc-2 .table-pick');
  var luc = new Date(Date.now() + 10 * 60000);
  var start = luc.toISOString();
  var url = '/api/tables/availability?start=' + encodeURIComponent(start) + '&guests=1';
  XacThuc.api(url).then(function (ban) {
    khoi.innerHTML = '';
    ban.forEach(function (muc) {
      var nut = document.createElement('button');
      nut.type = 'button';
      nut.className = 'pick';
      nut.dataset.id = muc.id;
      var ten = document.createElement('strong');
      ten.textContent = muc.name;
      var chiTiet = document.createElement('span');
      chiTiet.textContent = muc.capacity + ' chỗ · ' + muc.area;
      var trangThai = document.createElement('small');
      trangThai.textContent = muc.available ? 'Còn trống' : 'Không khả dụng';
      nut.disabled = !muc.available;
      nut.appendChild(ten);
      nut.appendChild(chiTiet);
      nut.appendChild(trangThai);
      nut.addEventListener('click', function () {
        khoi.querySelectorAll('.pick').forEach(function (n) { n.classList.remove('on'); });
        nut.classList.add('on');
        banDaChon = muc;
      });
      khoi.appendChild(nut);
    });
  }).catch(hienLoi);
}

function doiSoLuong(id, ten, gia, buoc) {
  var danhSach = docDon();
  var mon = danhSach.filter(function (m) { return m.id === id || (!m.id && m.ten === ten); })[0];
  if (!mon) {
    if (buoc > 0) danhSach.push({ id: id, ten: ten, gia: gia, sl: 1 });
  } else {
    mon.id = id;
    mon.ten = ten;
    mon.gia = gia;
    mon.sl = Math.max(0, Math.min(SO_LUONG_TOI_DA, Number(mon.sl) + buoc));
    if (mon.sl === 0) danhSach = danhSach.filter(function (m) { return m !== mon; });
  }
  luuDon(danhSach);
  capNhatSoMon();
}

function veMon() {
  var khoi = document.querySelector('#buoc-3 .dish-rows');
  khoi.innerHTML = '';
  var theoDanhMuc = {};
  monThucDon.filter(function (mon) { return mon.isAvailable; }).forEach(function (mon) {
    if (!theoDanhMuc[mon.categoryName]) theoDanhMuc[mon.categoryName] = [];
    theoDanhMuc[mon.categoryName].push(mon);
  });
  Object.keys(theoDanhMuc).forEach(function (tenDanhMuc) {
    var nhom = document.createElement('div');
    var nhan = document.createElement('p');
    nhan.className = 'dish-cat';
    nhan.textContent = tenDanhMuc;
    nhom.appendChild(nhan);
    theoDanhMuc[tenDanhMuc].forEach(function (mon) {
      var dong = document.createElement('div');
      dong.className = 'dish-row';
      dong.dataset.id = mon.id;
      var moTa = document.createElement('div');
      var ten = document.createElement('strong');
      ten.textContent = mon.name;
      var gia = document.createElement('span');
      gia.className = 'muted';
      gia.textContent = ' · ' + dinhDangTien(mon.price);
      moTa.appendChild(ten);
      moTa.appendChild(gia);
      var soLuong = docDon().filter(function (m) { return m.id === mon.id || (!m.id && m.ten === mon.name); })
        .reduce(function (tong, m) { return tong + Number(m.sl); }, 0);
      var qty = document.createElement('div');
      qty.className = 'qty';
      var tru = document.createElement('button');
      tru.type = 'button';
      tru.className = 'tru';
      tru.textContent = '−';
      var so = document.createElement('span');
      so.className = 'so';
      so.textContent = soLuong;
      var cong = document.createElement('button');
      cong.type = 'button';
      cong.className = 'cong';
      cong.textContent = '+';
      tru.addEventListener('click', function () { doiSoLuong(mon.id, mon.name, Number(mon.price), -1); veMon(); });
      cong.addEventListener('click', function () { doiSoLuong(mon.id, mon.name, Number(mon.price), 1); veMon(); });
      qty.appendChild(tru);
      qty.appendChild(so);
      qty.appendChild(cong);
      dong.appendChild(moTa);
      dong.appendChild(qty);
      nhom.appendChild(dong);
    });
    khoi.appendChild(nhom);
  });
  document.getElementById('tam-tinh').textContent = dinhDangTien(tongDon());
}

function layNoiNhan() {
  if (hinhThuc === 'taicho') return 'Tại chỗ, bàn ' + banDaChon.name;
  if (hinhThuc === 'mangdi') return 'Mang đi, nhận tại nhà hàng';
  return 'Giao hàng: ' + oDiaChi.value.trim();
}

function taoTomTat() {
  if (!hangThanhVien) return;
  var tien = UuDai.tinhTien(tongDon(), hangThanhVien.hang, maDangDung);
  var tenHinhThuc = { taicho: 'Tại chỗ', mangdi: 'Mang đi', giao: 'Giao hàng' };
  document.getElementById('tt-hinh').textContent = tenHinhThuc[hinhThuc];
  document.getElementById('tt-khach').textContent = document.getElementById('dm-ten').value + ' · ' + document.getElementById('dm-sdt').value;
  document.getElementById('tt-noi').textContent = layNoiNhan();
  document.getElementById('tt-tam').textContent = dinhDangTien(tien.tamTinh);
  document.getElementById('tt-nhan-hang').textContent = 'Giảm theo hạng ' + tien.hang.ten + ' (' + tien.hang.uuDai + '%)';
  document.getElementById('tt-giam-hang').textContent = '− ' + dinhDangTien(tien.giamHang);
  document.getElementById('tt-giam-ma').textContent = maDangDung ? '− ' + dinhDangTien(tien.giamMa) + ' (mã ' + maDangDung.ma + ')' : '—';
  document.getElementById('tt-tong').textContent = dinhDangTien(tien.tong);

  var oMon = document.getElementById('tt-mon');
  oMon.innerHTML = '';
  docDon().forEach(function (mon) {
    var dong = document.createElement('div');
    dong.textContent = mon.sl + ' × ' + mon.ten + ' — ' + dinhDangTien(mon.gia * mon.sl);
    oMon.appendChild(dong);
  });
}

document.querySelectorAll('.choice[data-tt]').forEach(function (nut) {
  nut.addEventListener('click', function () {
    document.querySelectorAll('.choice[data-tt]').forEach(function (n) { n.classList.remove('on'); });
    nut.classList.add('on');
    phuongThucThanhToan = nut.dataset.tt;
    capNhatQrThanhToan();
  });
});

document.getElementById('nut-ap-ma').addEventListener('click', function () {
  var oThongBao = document.getElementById('thong-bao-ma');
  oThongBao.style.display = 'block';
  UuDai.kiemTraMa(document.getElementById('dm-ma').value).then(function (kq) {
    maDangDung = kq.khuyenMai;
    oThongBao.className = 'notice';
    oThongBao.textContent = 'Đã áp dụng mã ' + maDangDung.ma + ': giảm ' + maDangDung.phanTram + '%.';
    taoTomTat();
  }).catch(function (loi) {
    maDangDung = null;
    oThongBao.className = 'notice error';
    oThongBao.textContent = loi.message;
    taoTomTat();
  });
});

document.getElementById('dm-ma').addEventListener('input', function () {
  maDangDung = null;
  document.getElementById('thong-bao-ma').style.display = 'none';
  taoTomTat();
});

document.getElementById('nut-xac-nhan').addEventListener('click', function () {
  if (dangGuiDon) return;
  var gio = docDon();
  if (!gio.length) return alert('Vui lòng chọn ít nhất một món.');
  if (gio.some(function (mon) { return !Number.isInteger(Number(mon.id)) || Number(mon.id) < 1; }))
    return alert('Giỏ hàng có món không còn trong thực đơn. Hãy xóa và chọn lại món đó.');
  if (!bieuMau.reportValidity()) return;
  if (hinhThuc === 'taicho' && !banDaChon) return alert('Vui lòng chọn một bàn.');
  if (hinhThuc === 'giao' && oDiaChi.value.trim().length < 10) return alert('Địa chỉ giao hàng phải có ít nhất 10 ký tự.');

  var nut = document.getElementById('nut-xac-nhan');
  dangGuiDon = true;
  nut.disabled = true;
  XacThuc.api('/api/orders', {
    method: 'POST',
    body: {
      type: hinhThuc === 'taicho' ? 'DineIn' : hinhThuc === 'mangdi' ? 'Takeaway' : 'Delivery',
      tableId: hinhThuc === 'taicho' ? banDaChon.id : null,
      deliveryAddress: hinhThuc === 'giao' ? oDiaChi.value.trim() : null,
      customerName: document.getElementById('dm-ten').value.trim(),
      phone: document.getElementById('dm-sdt').value.trim(),
      paymentMethod: phuongThucThanhToan,
      promoCode: maDangDung ? maDangDung.ma : null,
      note: document.getElementById('dm-ghichu').value.trim(),
      items: gio.map(function (mon) { return { menuItemId: mon.id, quantity: mon.sl }; })
    }
  }).then(function (don) {
    luuDon([]);
    capNhatSoMon();
    alert(phuongThucThanhToan === 'Online'
      ? 'Đã tạo đơn #' + don.id + '. Vào lịch sử đơn để hoàn tất thanh toán mô phỏng; không phát sinh giao dịch thật.'
      : 'Đã gửi đơn #' + don.id + '. Nhà hàng sẽ xác nhận sớm.');
    location.href = 'don-hang.html';
  }).catch(function (loi) {
    dangGuiDon = false;
    nut.disabled = false;
    hienLoi(loi);
  });
});

function khoiTaoDatMon() {
  var toi = XacThuc.layNguoiDung();
  if (!toi) return;
  document.getElementById('dm-ten').value = toi.ten || '';
  document.getElementById('dm-sdt').value = toi.sdt || '';
  oDiaChi.value = toi.diaChi || '';

  Promise.all([
    XacThuc.api('/api/menu-items'),
    UuDai.layHang()
  ]).then(function (ketQua) {
    monThucDon = ketQua[0];
    hangThanhVien = ketQua[1];
    var danhSach = docDon();
    danhSach.forEach(function (mon) {
      var khop = monThucDon.filter(function (m) { return m.id === mon.id || (!mon.id && m.name === mon.ten); })[0];
      if (khop) {
        mon.id = khop.id;
        mon.ten = khop.name;
        mon.gia = Number(khop.price);
      }
    });
    luuDon(danhSach);
    capNhatSoMon();
    veMon();
    capNhatHinhThuc();
    hienBuoc('1');
  }).catch(hienLoi);
}

XacThuc.sanSang.then(khoiTaoDatMon);
