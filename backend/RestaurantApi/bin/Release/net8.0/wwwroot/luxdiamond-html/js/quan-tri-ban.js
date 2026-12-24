var oLoi = document.getElementById('b-loi');
var oLuoi = document.getElementById('b-luoi');
var oChuThich = document.getElementById('b-chu-thich');
var dangSua = null;
var danhSachBan = [];
var NHAN = {
  Available: ['Trống', 'ok'],
  Occupied: ['Đang phục vụ', 'warn'],
  Reserved: ['Đã đặt trước', 'info']
};

function hienLoi(noiDung) {
  oLoi.textContent = noiDung;
  oLoi.style.display = noiDung ? 'block' : 'none';
}
function huyHieu(trangThai) {
  var thongTin = NHAN[trangThai] || [trangThai, 'muted'];
  var o = document.createElement('span');
  o.className = 'status tone-' + thongTin[1];
  o.textContent = thongTin[0];
  return o;
}
function datLaiBieuMau() {
  document.getElementById('form-ban').reset();
  dangSua = null;
  document.getElementById('b-tieu-de').textContent = 'Thêm bàn';
  document.getElementById('b-luu').textContent = 'Thêm bàn';
  document.getElementById('b-huy').style.display = 'none';
  hienLoi('');
}
function taiDuLieu() {
  return XacThuc.api('/api/tables').then(function (ban) {
    danhSachBan = ban;
    ve();
    hienLoi('');
  }).catch(function (loi) { hienLoi(loi.message); });
}
function ve() {
  oChuThich.innerHTML = '';
  Object.keys(NHAN).forEach(function (status) {
    var badge = document.createElement('span');
    badge.appendChild(huyHieu(status));
    badge.appendChild(document.createTextNode(' ' + danhSachBan.filter(function (ban) { return ban.status === status; }).length + ' bàn'));
    oChuThich.appendChild(badge);
  });
  oLuoi.innerHTML = '';
  danhSachBan.forEach(function (ban) {
    var the = document.createElement('div');
    the.className = 'table-card s-' + ban.status;
    var ten = document.createElement('strong');
    ten.textContent = ban.name;
    var thongTin = document.createElement('span');
    thongTin.textContent = ban.capacity + ' chỗ · ' + ban.area;
    the.appendChild(ten);
    the.appendChild(thongTin);
    the.appendChild(huyHieu(ban.status));

    var actions = document.createElement('div');
    actions.className = 'row-actions';
    Object.keys(NHAN).forEach(function (status) {
      if (status === ban.status) return;
      actions.appendChild(DuLieu.taoNut(NHAN[status][0], 'btn btn-ghost btn-sm', function () {
        XacThuc.api('/api/tables/' + ban.id + '/status', { method: 'PATCH', body: { status: status } })
          .then(taiDuLieu).catch(function (loi) { hienLoi(loi.message); });
      }));
    });
    actions.appendChild(DuLieu.taoNut('Sửa', 'btn btn-ghost btn-sm', function () {
      dangSua = ban.id;
      document.getElementById('b-ten').value = ban.name;
      document.getElementById('b-socho').value = ban.capacity;
      document.getElementById('b-khuvuc').value = ban.area;
      document.getElementById('b-tieu-de').textContent = 'Sửa bàn';
      document.getElementById('b-luu').textContent = 'Lưu thay đổi';
      document.getElementById('b-huy').style.display = '';
      hienLoi('');
    }));
    actions.appendChild(DuLieu.taoNut('Xóa', 'btn btn-ghost btn-sm', function () {
      if (!confirm('Xóa bàn ' + ban.name + '?')) return;
      XacThuc.api('/api/tables/' + ban.id, { method: 'DELETE' }).then(taiDuLieu).catch(function (loi) { hienLoi(loi.message); });
    }));
    the.appendChild(actions);
    oLuoi.appendChild(the);
  });
}

document.getElementById('form-ban').addEventListener('submit', function (e) {
  e.preventDefault();
  var payload = {
    name: document.getElementById('b-ten').value.trim(),
    capacity: Number(document.getElementById('b-socho').value),
    area: document.getElementById('b-khuvuc').value.trim()
  };
  var request = dangSua === null
    ? XacThuc.api('/api/tables', { method: 'POST', body: payload })
    : XacThuc.api('/api/tables/' + dangSua, { method: 'PUT', body: payload });
  request.then(function () { datLaiBieuMau(); return taiDuLieu(); }).catch(function (loi) { hienLoi(loi.message); });
});
document.getElementById('b-huy').addEventListener('click', datLaiBieuMau);
XacThuc.sanSang.then(function () {
  var nguoi = XacThuc.layNguoiDung();
  if (nguoi && (nguoi.vaiTro === 'Admin' || nguoi.vaiTro === 'Staff')) taiDuLieu();
});
