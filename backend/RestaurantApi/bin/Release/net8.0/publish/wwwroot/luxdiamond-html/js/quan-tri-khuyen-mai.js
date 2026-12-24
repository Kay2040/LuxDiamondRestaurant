var oBangKm = document.getElementById('bang-km');
var oLoiKm = document.getElementById('km-loi');
var oBangHang = document.getElementById('bang-hang');
var oThongBaoHang = document.getElementById('hang-thong-bao');
var khuyenMai = [];
var cacHang = [];
var NHAN_KM = {
  Dang: ['Đang áp dụng', 'ok'],
  ChuaBatDau: ['Chưa bắt đầu', 'info'],
  HetHan: ['Hết hạn', 'muted'],
  Tat: ['Đã tắt', 'muted']
};

function hienLoi(o, noiDung, laLoi) {
  o.textContent = noiDung;
  o.className = laLoi ? 'notice error' : 'notice';
  o.style.display = noiDung ? 'block' : 'none';
}
function taiDuLieu() {
  return Promise.all([
    XacThuc.api('/api/promotions'),
    XacThuc.api('/api/member-tiers')
  ]).then(function (ketQua) {
    khuyenMai = ketQua[0];
    cacHang = ketQua[1];
    veKhuyenMai();
    veHang();
  }).catch(function (loi) { hienLoi(oLoiKm, loi.message, true); });
}
function veKhuyenMai() {
  var hang = khuyenMai.map(function (km) {
    var status = NHAN_KM[km.status] || [km.status, 'muted'];
    var badge = document.createElement('span');
    badge.className = 'status tone-' + status[1];
    badge.textContent = status[0];
    var actions = document.createElement('span');
    actions.className = 'row-actions';
    actions.appendChild(DuLieu.taoNut(km.isActive ? 'Tắt' : 'Bật', 'btn btn-ghost btn-sm', function () {
      XacThuc.api('/api/promotions/' + km.id, {
        method: 'PUT',
        body: { code: km.code, percent: km.percent, startDate: km.startDate, endDate: km.endDate, isActive: !km.isActive }
      }).then(taiDuLieu).catch(function (loi) { hienLoi(oLoiKm, loi.message, true); });
    }));
    actions.appendChild(DuLieu.taoNut('Xóa', 'btn btn-ghost btn-sm', function () {
      if (!confirm('Xóa mã ' + km.code + '?')) return;
      XacThuc.api('/api/promotions/' + km.id, { method: 'DELETE' })
        .then(taiDuLieu).catch(function (loi) { hienLoi(oLoiKm, loi.message, true); });
    }));
    return [km.code, km.percent + '%', UuDai.ngayVN(km.startDate) + ' – ' + UuDai.ngayVN(km.endDate), badge, actions];
  });
  oBangKm.innerHTML = '';
  oBangKm.appendChild(DuLieu.taoBang(['Mã', 'Giảm', 'Thời hạn', 'Trạng thái', ''], hang));
}
function veHang() {
  var hang = cacHang.map(function (tier, i) {
    var oTen = document.createElement('input');
    oTen.className = 'o-so';
    oTen.maxLength = 30;
    oTen.value = tier.name;
    var oChiTieu = document.createElement('input');
    oChiTieu.className = 'o-so';
    oChiTieu.type = 'number';
    oChiTieu.min = 0;
    oChiTieu.step = 100000;
    oChiTieu.value = tier.minSpend;
    if (i === 0) oChiTieu.disabled = true;
    var oUuDai = document.createElement('input');
    oUuDai.className = 'o-so';
    oUuDai.type = 'number';
    oUuDai.min = 0;
    oUuDai.max = 100;
    oUuDai.step = 1;
    oUuDai.value = tier.discountPercent;
    return [oTen, oChiTieu, oUuDai];
  });
  oBangHang.innerHTML = '';
  oBangHang.appendChild(DuLieu.taoBang(['Tên hạng', 'Chi tiêu tối thiểu (₫)', 'Ưu đãi (%)'], hang));
}

document.getElementById('form-km').addEventListener('submit', function (e) {
  e.preventDefault();
  var payload = {
    code: document.getElementById('km-ma').value.trim().toUpperCase(),
    percent: Number(document.getElementById('km-phantram').value),
    startDate: document.getElementById('km-batdau').value,
    endDate: document.getElementById('km-ketthuc').value,
    isActive: true
  };
  XacThuc.api('/api/promotions', { method: 'POST', body: payload }).then(function () {
    e.target.reset();
    hienLoi(oLoiKm, '', false);
    return taiDuLieu();
  }).catch(function (loi) { hienLoi(oLoiKm, loi.message, true); });
});

document.getElementById('luu-hang').addEventListener('click', function () {
  var dong = oBangHang.querySelectorAll('tbody tr');
  var danhSach = [];
  var loi = '';
  dong.forEach(function (tr, i) {
    var o = tr.querySelectorAll('input');
    var ten = o[0].value.trim();
    var chiTieu = Number(o[1].value);
    var uuDai = Number(o[2].value);
    if (!ten) loi = 'Tên hạng không được để trống.';
    else if (o[1].value === '' || !Number.isInteger(chiTieu) || chiTieu < 0) loi = 'Chi tiêu tối thiểu phải là số nguyên không âm.';
    else if (i > 0 && chiTieu <= danhSach[i - 1].minSpend) loi = 'Chi tiêu tối thiểu của các hạng phải tăng dần.';
    else if (o[2].value === '' || !Number.isInteger(uuDai) || uuDai < 0 || uuDai > 100) loi = 'Ưu đãi phải là số nguyên từ 0 đến 100.';
    danhSach.push({ name: ten, minSpend: chiTieu, discountPercent: uuDai });
  });
  if (!loi && danhSach.length && danhSach[0].minSpend !== 0) loi = 'Hạng thấp nhất phải có chi tiêu tối thiểu bằng 0.';
  if (loi) return hienLoi(oThongBaoHang, loi, true);
  XacThuc.api('/api/member-tiers', { method: 'PUT', body: danhSach }).then(function () {
    hienLoi(oThongBaoHang, 'Đã lưu cấu hình hạng thành viên.', false);
    return taiDuLieu();
  }).catch(function (err) { hienLoi(oThongBaoHang, err.message, true); });
});

XacThuc.sanSang.then(function () {
  var nguoi = XacThuc.layNguoiDung();
  if (nguoi && nguoi.vaiTro === 'Admin') taiDuLieu();
});
