var oLoi = document.getElementById('ma-loi');
var oBang = document.getElementById('bang-mon');
var oTim = document.getElementById('ma-tim');
var oChonDanhMuc = document.getElementById('ma-danhmuc');
var dangSua = null;
var danhMuc = [];
var monAn = [];

function hienLoi(noiDung) {
  oLoi.textContent = noiDung;
  oLoi.style.display = noiDung ? 'block' : 'none';
}
function tien(so) { return Number(so).toLocaleString('vi-VN') + ' ₫'; }
function napDanhMuc(giaTriCu) {
  oChonDanhMuc.innerHTML = '';
  danhMuc.forEach(function (dm) { oChonDanhMuc.appendChild(new Option(dm.name, dm.id)); });
  if (giaTriCu) oChonDanhMuc.value = giaTriCu;
}
function datLaiBieuMau() {
  document.getElementById('form-mon').reset();
  dangSua = null;
  document.getElementById('ma-tieu-de').textContent = 'Thêm món mới';
  document.getElementById('ma-luu').textContent = 'Thêm món';
  document.getElementById('ma-huy').style.display = 'none';
  hienLoi('');
}
function duLieuTuForm() {
  return {
    categoryId: Number(oChonDanhMuc.value),
    name: document.getElementById('ma-ten').value.trim(),
    description: document.getElementById('ma-mota').value.trim(),
    price: Number(document.getElementById('ma-gia').value),
    imageUrl: document.getElementById('ma-anh').value.trim(),
    isAvailable: document.getElementById('ma-conban').checked,
    isFeatured: document.getElementById('ma-noibat').checked
  };
}
function batDauSua(mon) {
  dangSua = mon.id;
  document.getElementById('ma-ten').value = mon.name;
  oChonDanhMuc.value = mon.categoryId;
  document.getElementById('ma-gia').value = mon.price;
  document.getElementById('ma-anh').value = mon.imageUrl || '';
  document.getElementById('ma-mota').value = mon.description || '';
  document.getElementById('ma-conban').checked = mon.isAvailable;
  document.getElementById('ma-noibat').checked = mon.isFeatured;
  document.getElementById('ma-tieu-de').textContent = 'Sửa món';
  document.getElementById('ma-luu').textContent = 'Lưu thay đổi';
  document.getElementById('ma-huy').style.display = '';
  hienLoi('');
  document.getElementById('form-mon').scrollIntoView({ behavior: 'smooth' });
}
function ve() {
  var tuKhoa = oTim.value.trim().toLocaleLowerCase();
  var hang = monAn.filter(function (mon) {
    return mon.name.toLocaleLowerCase().indexOf(tuKhoa) !== -1;
  }).map(function (mon) {
    var anh = document.createTextNode('—');
    if (mon.imageUrl) {
      anh = document.createElement('img');
      anh.src = mon.imageUrl;
      anh.alt = '';
      anh.style.cssText = 'width: 48px; height: 36px; object-fit: cover; border-radius: 4px;';
      anh.onerror = function () { anh.style.display = 'none'; };
    }
    var dm = danhMuc.filter(function (d) { return d.id === mon.categoryId; })[0];
    var badge = document.createElement('span');
    badge.className = 'status ' + (mon.isAvailable ? 'tone-ok' : 'tone-muted');
    badge.textContent = mon.isAvailable ? 'Đang bán' : 'Tạm hết';
    var actions = document.createElement('span');
    actions.className = 'row-actions';
    actions.appendChild(DuLieu.taoNut('Sửa', 'btn btn-ghost btn-sm', function () { batDauSua(mon); }));
    actions.appendChild(DuLieu.taoNut(mon.isAvailable ? 'Báo hết' : 'Bán lại', 'btn btn-ghost btn-sm', function () {
      var payload = {
        categoryId: mon.categoryId, name: mon.name, description: mon.description,
        price: mon.price, imageUrl: mon.imageUrl, isAvailable: !mon.isAvailable, isFeatured: mon.isFeatured
      };
      XacThuc.api('/api/menu-items/' + mon.id, { method: 'PUT', body: payload }).then(taiDuLieu).catch(function (loi) { hienLoi(loi.message); });
    }));
    actions.appendChild(DuLieu.taoNut('Xóa', 'btn btn-ghost btn-sm', function () {
      if (!confirm('Xóa món "' + mon.name + '"?')) return;
      XacThuc.api('/api/menu-items/' + mon.id, { method: 'DELETE' }).then(taiDuLieu).catch(function (loi) { hienLoi(loi.message); });
    }));
    return [anh, mon.name, dm ? dm.name : '—', tien(mon.price), mon.isFeatured ? '◆' : '', badge, actions];
  });
  oBang.innerHTML = '';
  oBang.appendChild(DuLieu.taoBang(['Ảnh', 'Tên món', 'Danh mục', 'Giá', 'Nổi bật', 'Trạng thái', ''], hang));
}
function taiDuLieu() {
  return Promise.all([XacThuc.api('/api/categories'), XacThuc.api('/api/menu-items')]).then(function (ketQua) {
    danhMuc = ketQua[0];
    monAn = ketQua[1];
    napDanhMuc();
    ve();
    hienLoi('');
  }).catch(function (loi) { hienLoi(loi.message); });
}

document.getElementById('form-mon').addEventListener('submit', function (e) {
  e.preventDefault();
  var payload = duLieuTuForm();
  var request = dangSua === null
    ? XacThuc.api('/api/menu-items', { method: 'POST', body: payload })
    : XacThuc.api('/api/menu-items/' + dangSua, { method: 'PUT', body: payload });
  request.then(function () { datLaiBieuMau(); return taiDuLieu(); }).catch(function (loi) { hienLoi(loi.message); });
});
document.getElementById('ma-huy').addEventListener('click', datLaiBieuMau);
oTim.addEventListener('input', ve);
XacThuc.sanSang.then(function () {
  var nguoi = XacThuc.layNguoiDung();
  if (nguoi && (nguoi.vaiTro === 'Admin' || nguoi.vaiTro === 'Staff')) taiDuLieu();
});
