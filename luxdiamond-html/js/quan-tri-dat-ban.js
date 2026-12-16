var oBang = document.querySelector('.data-table tbody');
var cacTruongLoc = document.querySelectorAll('.toolbar input, .toolbar select');
var oNgay = document.querySelector('.toolbar input[type="date"]');
var oLoc = document.querySelector('.toolbar select');
var danhSachDatBan = [];
var TRANG_THAI = {
  Pending: ['Chờ xác nhận', 'warn'],
  Confirmed: ['Đã xác nhận', 'info'],
  Rejected: ['Bị từ chối', 'muted'],
  Cancelled: ['Đã hủy', 'muted'],
  Completed: ['Hoàn thành', 'ok']
};
var HANH_DONG = {
  Pending: [['Xác nhận', 'Confirmed', 'btn btn-sm'], ['Từ chối', 'Rejected', 'btn btn-ghost btn-sm']],
  Confirmed: [['Khách đã đến', 'Completed', 'btn btn-sm'], ['Hủy', 'Cancelled', 'btn btn-ghost btn-sm']]
};

function badge(status) {
  var info = TRANG_THAI[status] || [status, 'muted'];
  var o = document.createElement('span');
  o.className = 'status tone-' + info[1];
  o.textContent = info[0];
  return o;
}
function ve() {
  oBang.innerHTML = '';
  if (!danhSachDatBan.length) {
    var trTrong = document.createElement('tr');
    var tdTrong = document.createElement('td');
    tdTrong.colSpan = 9;
    tdTrong.textContent = 'Chưa có lượt đặt bàn';
    trTrong.appendChild(tdTrong);
    oBang.appendChild(trTrong);
    return;
  }
  danhSachDatBan.forEach(function (datBan) {
    var tr = document.createElement('tr');
    [
      '#' + datBan.id,
      datBan.customerName,
      datBan.phone,
      new Date(datBan.startTime).toLocaleString('vi-VN'),
      datBan.guestCount,
      datBan.tableName,
      'Không đặt trước'
    ].forEach(function (value) {
      var td = document.createElement('td');
      td.textContent = value;
      tr.appendChild(td);
    });
    var statusCell = document.createElement('td');
    statusCell.appendChild(badge(datBan.status));
    tr.appendChild(statusCell);
    var actionsCell = document.createElement('td');
    var actions = document.createElement('span');
    actions.className = 'row-actions';
    (HANH_DONG[datBan.status] || []).forEach(function (action) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = action[2];
      button.textContent = action[0];
      button.addEventListener('click', function () {
        XacThuc.api('/api/reservations/' + datBan.id + '/status', {
          method: 'PATCH',
          body: { status: action[1] }
        }).then(taiDuLieu).catch(function (loi) { alert(loi.message); });
      });
      actions.appendChild(button);
    });
    actionsCell.appendChild(actions);
    tr.appendChild(actionsCell);
    oBang.appendChild(tr);
  });
}
function taiDuLieu() {
  var params = [];
  if (oLoc.value) params.push('status=' + encodeURIComponent(oLoc.value));
  if (oNgay.value) params.push('date=' + encodeURIComponent(oNgay.value));
  var url = '/api/reservations' + (params.length ? '?' + params.join('&') : '');
  return XacThuc.api(url).then(function (datBan) {
    danhSachDatBan = datBan;
    ve();
  }).catch(function (loi) { alert(loi.message); });
}

oLoc.innerHTML = '';
[
  ['', 'Tất cả trạng thái'], ['Pending', 'Chờ xác nhận'], ['Confirmed', 'Đã xác nhận'],
  ['Rejected', 'Bị từ chối'], ['Cancelled', 'Đã hủy'], ['Completed', 'Hoàn thành']
].forEach(function (item) { oLoc.appendChild(new Option(item[1], item[0])); });
cacTruongLoc.forEach(function (o) { o.addEventListener('change', taiDuLieu); });
XacThuc.sanSang.then(function () {
  var nguoi = XacThuc.layNguoiDung();
  if (nguoi && (nguoi.vaiTro === 'Admin' || nguoi.vaiTro === 'Staff')) taiDuLieu();
});
