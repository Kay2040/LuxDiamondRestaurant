var oBang = document.getElementById('ds-khach-hang');
var oTim = document.getElementById('kh-tim');
var timerTim = null;

function ve(danhSach) {
  oBang.innerHTML = '';
  if (!danhSach.length) {
    var trong = document.createElement('tr');
    var oTrong = document.createElement('td');
    oTrong.colSpan = 7;
    oTrong.textContent = 'Không tìm thấy khách hàng.';
    trong.appendChild(oTrong);
    oBang.appendChild(trong);
    return;
  }
  danhSach.forEach(function (khach) {
    var tr = document.createElement('tr');
    [
      khach.fullName,
      khach.email,
      khach.phone || '—',
      khach.orderCount,
      Number(khach.totalSpend).toLocaleString('vi-VN') + ' ₫',
      new Date(khach.createdAt).toLocaleDateString('vi-VN')
    ].forEach(function (value) {
      var td = document.createElement('td');
      td.textContent = value;
      tr.appendChild(td);
    });
    var tdAction = document.createElement('td');
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-ghost btn-sm';
    button.textContent = khach.isActive ? 'Khóa tài khoản' : 'Mở khóa';
    button.addEventListener('click', function () {
      XacThuc.api('/api/users/' + khach.id + '/active', {
        method: 'PATCH',
        body: { isActive: !khach.isActive }
      }).then(taiDanhSach).catch(function (loi) { alert(loi.message); });
    });
    tdAction.appendChild(button);
    tr.appendChild(tdAction);
    oBang.appendChild(tr);
  });
}
function taiDanhSach() {
  var tuKhoa = oTim.value.trim();
  var url = '/api/users?role=Customer';
  if (tuKhoa) url += '&search=' + encodeURIComponent(tuKhoa);
  return XacThuc.api(url).then(ve).catch(function (loi) { alert(loi.message); });
}
oTim.addEventListener('input', function () {
  clearTimeout(timerTim);
  timerTim = setTimeout(taiDanhSach, 250);
});
XacThuc.sanSang.then(function () {
  var nguoi = XacThuc.layNguoiDung();
  if (nguoi && nguoi.vaiTro === 'Admin') taiDanhSach();
});
