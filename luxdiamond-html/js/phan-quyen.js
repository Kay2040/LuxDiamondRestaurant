var oDanhSach = document.getElementById('ds-tai-khoan');
var toi = null;
var cacTaiKhoan = [];
var NHAN_VAI_TRO = { Customer: 'Khách hàng', Staff: 'Nhân viên', Admin: 'Quản trị viên' };

function veDanhSach() {
  oDanhSach.innerHTML = '';
  cacTaiKhoan.filter(function (tk) { return tk.role !== 'Customer'; }).forEach(function (tk) {
    var dong = document.createElement('tr');
    [tk.fullName, tk.email, tk.phone || '—'].forEach(function (text) {
      var td = document.createElement('td');
      td.textContent = text;
      dong.appendChild(td);
    });

    var vaiTro = document.createElement('td');
    var chonVaiTro = document.createElement('select');
    Object.keys(NHAN_VAI_TRO).forEach(function (role) { chonVaiTro.appendChild(new Option(NHAN_VAI_TRO[role], role)); });
    chonVaiTro.value = tk.role;
    chonVaiTro.disabled = toi && toi.id === tk.id;
    chonVaiTro.title = chonVaiTro.disabled ? 'Không thể đổi vai trò của chính mình' : '';
    chonVaiTro.addEventListener('change', function () {
      XacThuc.api('/api/users/' + tk.id + '/role', { method: 'PATCH', body: { status: chonVaiTro.value } })
        .then(taiDanhSach).catch(function (loi) { alert(loi.message); chonVaiTro.value = tk.role; });
    });
    vaiTro.appendChild(chonVaiTro);
    dong.appendChild(vaiTro);

    var trangThai = document.createElement('td');
    var badge = document.createElement('span');
    badge.className = 'status ' + (tk.isActive ? 'tone-ok' : 'tone-muted');
    badge.textContent = tk.isActive ? 'Đang hoạt động' : 'Đã khóa';
    trangThai.appendChild(badge);
    dong.appendChild(trangThai);

    var actionsCell = document.createElement('td');
    var action = document.createElement('button');
    action.type = 'button';
    action.className = 'btn btn-ghost btn-sm';
    action.textContent = tk.isActive ? 'Khóa' : 'Mở khóa';
    action.disabled = toi && toi.id === tk.id;
    action.addEventListener('click', function () {
      XacThuc.api('/api/users/' + tk.id + '/active', { method: 'PATCH', body: { isActive: !tk.isActive } })
        .then(taiDanhSach).catch(function (loi) { alert(loi.message); });
    });
    actionsCell.appendChild(action);
    dong.appendChild(actionsCell);
    oDanhSach.appendChild(dong);
  });
}
function taiDanhSach() {
  return XacThuc.api('/api/users').then(function (list) {
    cacTaiKhoan = list;
    veDanhSach();
  }).catch(function (loi) { alert(loi.message); });
}
XacThuc.sanSang.then(function () {
  toi = XacThuc.layNguoiDung();
  if (toi && toi.vaiTro === 'Admin') taiDanhSach();
});
