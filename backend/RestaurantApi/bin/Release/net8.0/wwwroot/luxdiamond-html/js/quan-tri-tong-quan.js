var svgNS = 'http://www.w3.org/2000/svg';
var oSection = document.querySelector('.admin-section');

function themSvg(parent, tag, attributes, text) {
  var node = document.createElementNS(svgNS, tag);
  Object.keys(attributes || {}).forEach(function (key) { node.setAttribute(key, attributes[key]); });
  if (text) node.textContent = text;
  parent.appendChild(node);
  return node;
}
function veBieuDo(danhSach) {
  var svg = document.querySelector('.line-chart');
  svg.innerHTML = '';
  var max = Math.max.apply(null, danhSach.map(function (d) { return Number(d.revenue); }).concat([1]));
  var points = [];
  danhSach.forEach(function (item, i) {
    var x = 70 + i * (460 / Math.max(1, danhSach.length - 1));
    var y = 220 - Number(item.revenue) / max * 180;
    points.push(x + ',' + y);
    themSvg(svg, 'line', { x1: 44, x2: 548, y1: y, y2: y, stroke: '#e2d9c8', 'stroke-dasharray': '3 3' });
    themSvg(svg, 'text', { x: 38, y: y + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#6b665c' },
      (Number(item.revenue) / 1000000).toFixed(1) + 'tr');
    var date = new Date(item.date + 'T00:00:00');
    themSvg(svg, 'text', { x: x, y: 252, 'text-anchor': 'middle', 'font-size': 11, fill: '#6b665c' },
      date.toLocaleDateString('vi-VN', { weekday: 'short' }));
  });
  themSvg(svg, 'polyline', { fill: 'none', stroke: '#b9975b', 'stroke-width': 3, points: points.join(' ') });
  danhSach.forEach(function (item, i) {
    var x = 70 + i * (460 / Math.max(1, danhSach.length - 1));
    var y = 220 - Number(item.revenue) / max * 180;
    var circle = themSvg(svg, 'circle', { cx: x, cy: y, r: 4, fill: '#b9975b' });
    themSvg(circle, 'title', {}, Number(item.revenue).toLocaleString('vi-VN') + ' ₫');
  });
}
function veBan(ban) {
  var khoi = document.querySelector('.mini-tables');
  khoi.innerHTML = '';
  ban.forEach(function (muc) {
    var card = document.createElement('div');
    card.className = 'mini-table s-' + muc.status;
    var ten = document.createElement('strong');
    ten.textContent = muc.name;
    var cho = document.createElement('span');
    cho.textContent = muc.capacity + ' chỗ';
    card.appendChild(ten);
    card.appendChild(cho);
    khoi.appendChild(card);
  });
}
function veDon(danhSach) {
  var tbody = document.querySelector('.admin-section .panel:last-child tbody');
  tbody.innerHTML = '';
  danhSach.slice(0, 5).forEach(function (don) {
    var tr = document.createElement('tr');
    var place = don.type === 'DineIn' ? don.tableName : don.type === 'Delivery' ? 'Giao hàng' : 'Mang đi';
    var status = {
      Pending: ['Chờ xác nhận', 'warn'], Confirmed: ['Đã xác nhận', 'info'],
      Preparing: ['Đang chế biến', 'warn'], Served: ['Đã phục vụ', 'info'],
      Completed: ['Hoàn thành', 'ok'], Cancelled: ['Đã hủy', 'muted']
    }[don.status] || [don.status, 'muted'];
    [ '#' + don.id, don.customerName, place || '—', Number(don.total).toLocaleString('vi-VN') + ' ₫' ].forEach(function (value) {
      var td = document.createElement('td');
      td.textContent = value;
      tr.appendChild(td);
    });
    var tdStatus = document.createElement('td');
    var badge = document.createElement('span');
    badge.className = 'status tone-' + status[1];
    badge.textContent = status[0];
    tdStatus.appendChild(badge);
    tr.appendChild(tdStatus);
    tbody.appendChild(tr);
  });
}

XacThuc.sanSang.then(function () {
  var nguoi = XacThuc.layNguoiDung();
  if (!nguoi || nguoi.vaiTro !== 'Admin') return;
  return Promise.all([
    XacThuc.api('/api/stats/summary'),
    XacThuc.api('/api/tables'),
    XacThuc.api('/api/orders')
  ]).then(function (ketQua) {
    var summary = ketQua[0];
    var stats = document.querySelectorAll('.admin-section > .stat-grid .stat strong');
    stats[0].textContent = Number(summary.today.revenue).toLocaleString('vi-VN') + ' ₫';
    stats[1].textContent = summary.today.orders;
    stats[2].textContent = summary.today.reservations;
    stats[3].textContent = summary.today.occupiedTables + ' / ' + summary.today.totalTables;
    veBieuDo(summary.revenueByDay);
    veBan(ketQua[1]);
    veDon(ketQua[2]);
  }).catch(function (loi) {
    var notice = document.createElement('p');
    notice.className = 'notice error';
    notice.textContent = loi.message;
    oSection.insertBefore(notice, oSection.firstChild);
  });
});
