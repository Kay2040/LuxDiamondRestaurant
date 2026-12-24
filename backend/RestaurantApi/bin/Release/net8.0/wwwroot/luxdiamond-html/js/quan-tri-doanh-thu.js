var mauSac = ['#131c2b', '#b9975b', '#8f3a2b', '#6b7a99', '#9c7653', '#56705f'];
var oSection = document.querySelector('.admin-section');
var duLieuBaoCao = null;
var cacDon = [];

function thangVietNam(date) {
  return new Date(date.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 7);
}
function veDoanhThu(summary) {
  var nowMonth = thangVietNam(new Date());
  var byMonth = summary.revenueByMonth;
  var thongKeThang = byMonth.filter(function (item) { return item.month === nowMonth; })[0];
  var donThang = cacDon.filter(function (don) {
    return don.status !== 'Cancelled' && thangVietNam(new Date(don.createdAt)) === nowMonth;
  });
  var revenue = thongKeThang ? Number(thongKeThang.revenue) : 0;
  var avg = donThang.length ? revenue / donThang.length : 0;
  var stats = document.querySelectorAll('.stat-grid .stat strong');
  stats[0].textContent = revenue.toLocaleString('vi-VN') + ' ₫';
  stats[1].textContent = donThang.length.toLocaleString('vi-VN');
  stats[2].textContent = avg.toLocaleString('vi-VN', { maximumFractionDigits: 0 }) + ' ₫';

  var bars = document.querySelector('.bars');
  bars.innerHTML = '';
  var max = Math.max.apply(null, byMonth.map(function (item) { return Number(item.revenue); }).concat([1]));
  byMonth.forEach(function (item) {
    var month = document.createElement('div');
    month.className = 'bar-item';
    var amount = document.createElement('em');
    amount.textContent = (Number(item.revenue) / 1000000).toFixed(1) + 'tr';
    var bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = Math.max(2, Number(item.revenue) / max * 85) + '%';
    var label = document.createElement('span');
    label.textContent = item.month.slice(5);
    month.appendChild(amount);
    month.appendChild(bar);
    month.appendChild(label);
    bars.appendChild(month);
  });

  var categories = summary.byCategory;
  var pie = document.querySelector('.pie');
  var offset = 0;
  var stops = categories.map(function (item, i) {
    var start = offset;
    offset += Number(item.percent);
    return mauSac[i % mauSac.length] + ' ' + start + '% ' + offset + '%';
  });
  pie.style.background = categories.length ? 'conic-gradient(' + stops.join(', ') + ')' : '#e8e4dc';
  var legend = document.querySelector('.legend-list');
  legend.innerHTML = '';
  categories.forEach(function (item, i) {
    var li = document.createElement('li');
    var dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.backgroundColor = mauSac[i % mauSac.length];
    li.appendChild(dot);
    li.appendChild(document.createTextNode(item.name + ' ' + item.percent + '%'));
    legend.appendChild(li);
  });
  duLieuBaoCao = summary;
}

function csvEscape(value) {
  return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
}
function xuatCsv() {
  if (!duLieuBaoCao) return;
  var rows = [['Nhóm', 'Tên', 'Số lượng', 'Doanh thu']];
  duLieuBaoCao.revenueByMonth.forEach(function (item) {
    rows.push(['Theo tháng', item.month, '', item.revenue]);
  });
  duLieuBaoCao.topItems.forEach(function (item) {
    rows.push(['Món bán chạy', item.name, item.quantity, item.revenue]);
  });
  duLieuBaoCao.byCategory.forEach(function (item) {
    rows.push(['Danh mục', item.name, item.percent + '%', item.revenue]);
  });
  var content = '\uFEFF' + rows.map(function (row) { return row.map(csvEscape).join(','); }).join('\r\n');
  var url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  var link = document.createElement('a');
  link.href = url;
  link.download = 'luxdiamond-bao-cao.csv';
  link.click();
  URL.revokeObjectURL(url);
}

document.getElementById('xuat-bao-cao').addEventListener('click', xuatCsv);
XacThuc.sanSang.then(function () {
  var nguoi = XacThuc.layNguoiDung();
  if (!nguoi || nguoi.vaiTro !== 'Admin') return;
  return Promise.all([
    XacThuc.api('/api/stats/summary'),
    XacThuc.api('/api/orders')
  ]).then(function (ketQua) {
    cacDon = ketQua[1];
    veDoanhThu(ketQua[0]);
  }).catch(function (loi) {
    var notice = document.createElement('p');
    notice.className = 'notice error';
    notice.textContent = loi.message;
    oSection.insertBefore(notice, oSection.firstChild);
  });
});
