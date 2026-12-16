// ===== Giỏ món đã chọn =====
var oDanhSach = document.getElementById('ds-mon');

function dinhDangTien(so) {
  return so.toLocaleString('vi-VN') + ' ₫';
}

function doiSoLuong(ten, thayDoi) {
  var danhSach = docDon();
  var mon = danhSach.filter(function (m) { return m.ten === ten; })[0];
  if (!mon) return;

  mon.sl = Math.min(SO_LUONG_TOI_DA, mon.sl + thayDoi);
  if (mon.sl <= 0) danhSach = danhSach.filter(function (m) { return m.ten !== ten; });
  luuDon(danhSach);
  capNhatSoMon();
  veDon();
}

function xoaMon(ten) {
  luuDon(docDon().filter(function (mon) { return mon.ten !== ten; }));
  capNhatSoMon();
  veDon();
}

function veDon() {
  var danhSach = docDon();
  var tong = 0;
  oDanhSach.innerHTML = '';

  danhSach.forEach(function (mon) {
    tong += mon.gia * mon.sl;

    var dong = document.createElement('li');
    dong.className = 'don-row';
    dong.innerHTML =
      '<div class="don-name"><strong></strong><span></span></div>' +
      '<div class="qty"><button class="tru" type="button" aria-label="Giảm số lượng">−</button><span class="don-sl"></span><button class="cong" type="button" aria-label="Tăng số lượng">+</button></div>' +
      '<span class="don-line"></span>' +
      '<button class="btn btn-ghost btn-sm xoa-mon" type="button">Xóa</button>';

    dong.querySelector('strong').textContent = mon.ten;
    dong.querySelector('.don-name span').textContent = dinhDangTien(mon.gia);
    dong.querySelector('.don-sl').textContent = mon.sl;
    dong.querySelector('.don-line').textContent = dinhDangTien(mon.gia * mon.sl);
    dong.querySelector('.tru').addEventListener('click', function () { doiSoLuong(mon.ten, -1); });
    dong.querySelector('.cong').addEventListener('click', function () { doiSoLuong(mon.ten, 1); });
    dong.querySelector('.xoa-mon').setAttribute('aria-label', 'Xóa ' + mon.ten + ' khỏi đơn món');
    dong.querySelector('.xoa-mon').addEventListener('click', function () { xoaMon(mon.ten); });
    oDanhSach.appendChild(dong);
  });

  document.getElementById('tong-tien').textContent = dinhDangTien(tong);
  document.getElementById('don-trong').style.display = danhSach.length === 0 ? 'block' : 'none';
  document.getElementById('don-co-mon').style.display = danhSach.length === 0 ? 'none' : 'flex';
}

veDon();
