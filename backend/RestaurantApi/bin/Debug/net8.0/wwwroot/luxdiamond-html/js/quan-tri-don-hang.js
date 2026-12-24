var oBang = document.querySelector('.data-table tbody');
var oLoc = document.querySelector('.toolbar select');
var oTim = document.querySelector('.toolbar input[type="search"]');
var danhSachDon = [];
var TRANG_THAI = {
  Pending: ['Chờ xác nhận', 'warn'],
  Confirmed: ['Đã xác nhận', 'info'],
  Preparing: ['Đang chế biến', 'warn'],
  Served: ['Đã phục vụ', 'info'],
  Completed: ['Hoàn thành', 'ok'],
  Cancelled: ['Đã hủy', 'muted']
};
var HANH_DONG = {
  Pending: [['Xác nhận', 'Confirmed', 'btn btn-sm'], ['Hủy', 'Cancelled', 'btn btn-ghost btn-sm']],
  Confirmed: [['Chế biến', 'Preparing', 'btn btn-sm'], ['Hủy', 'Cancelled', 'btn btn-ghost btn-sm']],
  Preparing: [['Đã phục vụ', 'Served', 'btn btn-sm'], ['Hủy', 'Cancelled', 'btn btn-ghost btn-sm']],
  Served: [['Hoàn thành', 'Completed', 'btn btn-sm']]
};

function badge(status) {
  var info = TRANG_THAI[status] || [status, 'muted'];
  var o = document.createElement('span');
  o.className = 'status tone-' + info[1];
  o.textContent = info[0];
  return o;
}
function taoNut(chu, lop, hanhDong) {
  var o = document.createElement('button');
  o.type = 'button';
  o.className = lop;
  o.textContent = chu;
  o.addEventListener('click', hanhDong);
  return o;
}
function ve() {
  var tuKhoa = oTim.value.trim().toLocaleLowerCase();
  var status = oLoc.value;
  var cacDon = danhSachDon.filter(function (don) {
    var matchStatus = !status || don.status === status;
    var noiDung = (don.id + ' ' + don.customerName + ' ' + don.phone + ' ' + don.tableName + ' ' + don.deliveryAddress).toLocaleLowerCase();
    return matchStatus && noiDung.indexOf(tuKhoa) !== -1;
  });
  oBang.innerHTML = '';
  if (!cacDon.length) {
    var trTrong = document.createElement('tr');
    var tdTrong = document.createElement('td');
    tdTrong.colSpan = 9;
    tdTrong.textContent = 'Chưa có đơn hàng';
    trTrong.appendChild(tdTrong);
    oBang.appendChild(trTrong);
    return;
  }
  cacDon.forEach(function (don) {
    var tr = document.createElement('tr');
    var gio = new Date(don.createdAt).toLocaleString('vi-VN');
    var noiNhan = don.type === 'DineIn' ? don.tableName : don.type === 'Delivery' ? 'Giao hàng' : 'Mang đi';
    var soMon = don.items.reduce(function (tong, mon) { return tong + mon.quantity; }, 0);
    var values = [
      '#' + don.id,
      gio,
      don.customerName,
      noiNhan || '—',
      soMon,
      Number(don.total).toLocaleString('vi-VN') + ' ₫',
      (don.paymentMethod === 'Online' ? 'Online (mô phỏng)' : 'Trực tiếp') + ' · ' +
        (don.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Chưa thanh toán')
    ];
    values.forEach(function (value) {
      var td = document.createElement('td');
      td.textContent = value;
      tr.appendChild(td);
    });
    var statusCell = document.createElement('td');
    statusCell.appendChild(badge(don.status));
    tr.appendChild(statusCell);
    var actionCell = document.createElement('td');
    var actions = document.createElement('span');
    actions.className = 'row-actions';
    (HANH_DONG[don.status] || []).forEach(function (action) {
      actions.appendChild(taoNut(action[0], action[2], function () {
        XacThuc.api('/api/orders/' + don.id + '/status', { method: 'PATCH', body: { status: action[1] } })
          .then(taiDuLieu).catch(function (loi) { alert(loi.message); });
      }));
    });
    actionCell.appendChild(actions);
    tr.appendChild(actionCell);
    oBang.appendChild(tr);
  });
}
function taiDuLieu() {
  var url = '/api/orders';
  if (oLoc.value) url += '?status=' + encodeURIComponent(oLoc.value);
  return XacThuc.api(url).then(function (don) {
    danhSachDon = don;
    ve();
  }).catch(function (loi) { alert(loi.message); });
}

oLoc.innerHTML = '';
[
  ['', 'Tất cả trạng thái'], ['Pending', 'Chờ xác nhận'], ['Confirmed', 'Đã xác nhận'],
  ['Preparing', 'Đang chế biến'], ['Served', 'Đã phục vụ'], ['Completed', 'Hoàn thành'], ['Cancelled', 'Đã hủy']
].forEach(function (item) { oLoc.appendChild(new Option(item[1], item[0])); });
oLoc.addEventListener('change', taiDuLieu);
oTim.addEventListener('input', ve);
XacThuc.sanSang.then(function () {
  var nguoi = XacThuc.layNguoiDung();
  if (nguoi && (nguoi.vaiTro === 'Admin' || nguoi.vaiTro === 'Staff')) taiDuLieu();
});
