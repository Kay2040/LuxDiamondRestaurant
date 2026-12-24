var bieuMau = document.getElementById('form-dat-ban');
var cacBuoc = document.querySelectorAll('.buoc');
var cacMucBuoc = document.querySelectorAll('.wizard-steps li');
var oNgay = document.getElementById('ngay');
var oGio = document.getElementById('gio');
var buocHienTai = 1;
var banDaChon = null;
var danhSachBan = [];

function laySoKhach() { return Number(document.getElementById('so-khach').value); }

function ngayHomNay() {
  var now = new Date();
  return now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
}

function ngayGioDaChon() {
  return new Date(oNgay.value + 'T' + oGio.value);
}

function capNhatGio() {
  var now = new Date();
  var gioDauTien = null;
  Array.prototype.forEach.call(oGio.options, function (option) {
    option.disabled = !!oNgay.value && oNgay.value === ngayHomNay() &&
      new Date(oNgay.value + 'T' + option.value).getTime() <= now.getTime();
    if (!option.disabled && gioDauTien === null) gioDauTien = option.value;
  });
  var dangChon = Array.prototype.filter.call(oGio.options, function (option) {
    return option.value === oGio.value && !option.disabled;
  })[0];
  if (!dangChon && gioDauTien !== null) oGio.value = gioDauTien;
}

function gioHopLe() {
  if (!oNgay.value || !oGio.value || ngayGioDaChon() <= new Date()) {
    alert('Giờ đặt bàn phải ở tương lai.');
    return false;
  }
  return true;
}

function hienBuoc(so) {
  buocHienTai = so;
  cacBuoc.forEach(function (buoc) { buoc.style.display = buoc.id === 'buoc-' + so ? 'block' : 'none'; });
  cacMucBuoc.forEach(function (muc, i) {
    muc.className = i + 1 === so ? 'active' : i + 1 < so ? 'done' : '';
  });
  if (so === 2) napBan();
  if (so === 3) taoTomTat();
}

document.querySelectorAll('[data-sang]').forEach(function (nut) {
  nut.addEventListener('click', function () {
    var dich = Number(nut.dataset.sang);
    if (dich > buocHienTai) {
      if (buocHienTai === 1 && (!bieuMau.reportValidity() || !gioHopLe())) return;
      if (buocHienTai === 2 && !banDaChon) return alert('Vui lòng chọn một bàn còn trống.');
    }
    hienBuoc(dich);
  });
});

function locBan() {
  var oChon = document.querySelector('.chips button.on');
  var khuVuc = oChon ? oChon.dataset.kv : 'all';
  document.querySelectorAll('.pick').forEach(function (nut) {
    nut.style.display = khuVuc === 'all' || nut.dataset.kv === khuVuc ? '' : 'none';
  });
}

document.querySelectorAll('.chips button').forEach(function (nut) {
  nut.addEventListener('click', function () {
    document.querySelectorAll('.chips button').forEach(function (n) { n.classList.remove('on'); });
    nut.classList.add('on');
    locBan();
  });
});

function napBan() {
  if (!gioHopLe()) return;
  banDaChon = null;
  var khoi = document.querySelector('.table-pick');
  khoi.innerHTML = '';
  var start = ngayGioDaChon().toISOString();
  var url = '/api/tables/availability?start=' + encodeURIComponent(start) + '&guests=' + laySoKhach();
  XacThuc.api(url).then(function (ban) {
    danhSachBan = ban;
    ban.forEach(function (muc) {
      var nut = document.createElement('button');
      nut.type = 'button';
      nut.className = 'pick';
      nut.dataset.ten = muc.name;
      nut.dataset.kv = muc.area;
      nut.dataset.cho = muc.capacity;
      var ten = document.createElement('strong');
      ten.textContent = muc.name;
      var chiTiet = document.createElement('span');
      chiTiet.textContent = muc.capacity + ' chỗ · ' + muc.area;
      var ghiChu = document.createElement('small');
      ghiChu.textContent = muc.available ? 'Còn trống' :
        muc.capacity < laySoKhach() ? 'Không đủ chỗ' :
          muc.status === 'Occupied' ? 'Đang phục vụ' : 'Đã có người đặt';
      nut.disabled = !muc.available;
      nut.appendChild(ten);
      nut.appendChild(chiTiet);
      nut.appendChild(ghiChu);
      nut.addEventListener('click', function () {
        khoi.querySelectorAll('.pick').forEach(function (n) { n.classList.remove('on'); });
        nut.classList.add('on');
        banDaChon = muc;
      });
      khoi.appendChild(nut);
    });
    locBan();
  }).catch(function (loi) {
    khoi.textContent = 'Không thể tải danh sách bàn: ' + loi.message;
    alert(loi.message);
  });
}

function taoTomTat() {
  document.getElementById('tt-khach').textContent =
    document.getElementById('ho-ten').value + ' · ' + document.getElementById('sdt').value;
  document.getElementById('tt-gio').textContent =
    oGio.value + ' ngày ' + oNgay.value + ' · ' + laySoKhach() + ' khách';
  document.getElementById('tt-ban').textContent =
    banDaChon ? banDaChon.name + ' · ' + banDaChon.capacity + ' chỗ · ' + banDaChon.area : '';
  document.getElementById('tt-ghichu').textContent = document.getElementById('ghi-chu').value || 'Không có';
}

oNgay.min = ngayHomNay();
oNgay.addEventListener('change', function () { banDaChon = null; capNhatGio(); });
oGio.addEventListener('change', function () { banDaChon = null; capNhatGio(); });
document.getElementById('so-khach').addEventListener('change', function () { banDaChon = null; });
capNhatGio();
XacThuc.sanSang.then(function () {
  var toi = XacThuc.layNguoiDung();
  if (!toi) return;
  document.getElementById('ho-ten').value = toi.ten || '';
  document.getElementById('sdt').value = toi.sdt || '';
});

document.getElementById('nut-xac-nhan').addEventListener('click', function () {
  if (!bieuMau.reportValidity() || !gioHopLe() || !banDaChon) return;
  var nut = document.getElementById('nut-xac-nhan');
  nut.disabled = true;
  XacThuc.api('/api/reservations', {
    method: 'POST',
    body: {
      tableId: banDaChon.id,
      startTime: ngayGioDaChon().toISOString(),
      guestCount: laySoKhach(),
      customerName: document.getElementById('ho-ten').value.trim(),
      phone: document.getElementById('sdt').value.trim(),
      note: document.getElementById('ghi-chu').value.trim()
    }
  }).then(function (datBan) {
    alert('Đã gửi yêu cầu đặt bàn #' + datBan.id + '. Nhà hàng sẽ xác nhận sớm.');
    location.href = 'don-hang.html';
  }).catch(function (loi) {
    nut.disabled = false;
    alert(loi.message);
    napBan();
  });
});
