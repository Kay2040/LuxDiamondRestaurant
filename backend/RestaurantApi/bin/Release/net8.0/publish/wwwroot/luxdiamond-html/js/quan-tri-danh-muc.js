var oLoi = document.getElementById('dm-loi');
var oBang = document.getElementById('bang-dm');
var dangSua = null;
var danhMuc = [];
var monAn = [];

function hienLoi(noiDung) {
  oLoi.textContent = noiDung;
  oLoi.style.display = noiDung ? 'block' : 'none';
}
function datLaiBieuMau() {
  document.getElementById('form-dm').reset();
  dangSua = null;
  document.getElementById('dm-tieu-de').textContent = 'Thêm danh mục';
  document.getElementById('dm-luu').textContent = 'Thêm danh mục';
  document.getElementById('dm-huy').style.display = 'none';
  hienLoi('');
}
function batDauSua(dm) {
  dangSua = dm.id;
  document.getElementById('dm-ten').value = dm.name;
  document.getElementById('dm-thutu').value = dm.sortOrder;
  document.getElementById('dm-mota').value = dm.description || '';
  document.getElementById('dm-tieu-de').textContent = 'Sửa danh mục';
  document.getElementById('dm-luu').textContent = 'Lưu thay đổi';
  document.getElementById('dm-huy').style.display = '';
  hienLoi('');
}
function ve() {
  var hang = danhMuc.map(function (dm) {
    var soMon = monAn.filter(function (mon) { return mon.categoryId === dm.id; }).length;
    var actions = document.createElement('span');
    actions.className = 'row-actions';
    actions.appendChild(DuLieu.taoNut('Sửa', 'btn btn-ghost btn-sm', function () { batDauSua(dm); }));
    actions.appendChild(DuLieu.taoNut('Xóa', 'btn btn-ghost btn-sm', function () {
      if (!confirm('Xóa danh mục "' + dm.name + '"?')) return;
      XacThuc.api('/api/categories/' + dm.id, { method: 'DELETE' }).then(taiDuLieu).catch(function (loi) { hienLoi(loi.message); });
    }));
    return [dm.sortOrder, dm.name, dm.description || '', soMon, actions];
  });
  oBang.innerHTML = '';
  oBang.appendChild(DuLieu.taoBang(['Thứ tự', 'Tên danh mục', 'Mô tả', 'Số món', ''], hang));
}
function taiDuLieu() {
  return Promise.all([XacThuc.api('/api/categories'), XacThuc.api('/api/menu-items')]).then(function (ketQua) {
    danhMuc = ketQua[0];
    monAn = ketQua[1];
    ve();
    hienLoi('');
  }).catch(function (loi) { hienLoi(loi.message); });
}

document.getElementById('form-dm').addEventListener('submit', function (e) {
  e.preventDefault();
  var payload = {
    name: document.getElementById('dm-ten').value.trim(),
    description: document.getElementById('dm-mota').value.trim(),
    sortOrder: Number(document.getElementById('dm-thutu').value || danhMuc.length + 1)
  };
  var request = dangSua === null
    ? XacThuc.api('/api/categories', { method: 'POST', body: payload })
    : XacThuc.api('/api/categories/' + dangSua, { method: 'PUT', body: payload });
  request.then(function () { datLaiBieuMau(); return taiDuLieu(); }).catch(function (loi) { hienLoi(loi.message); });
});
document.getElementById('dm-huy').addEventListener('click', datLaiBieuMau);
XacThuc.sanSang.then(function () {
  var nguoi = XacThuc.layNguoiDung();
  if (nguoi && nguoi.vaiTro === 'Admin') taiDuLieu();
});
