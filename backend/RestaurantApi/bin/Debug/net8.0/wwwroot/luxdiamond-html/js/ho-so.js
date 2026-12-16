function hienThongBao(id, noiDung, laLoi) {
  var o = document.getElementById(id);
  o.textContent = noiDung;
  o.className = laLoi ? 'notice error' : 'notice';
  o.style.display = 'block';
}

function dinhKhoiTaoHoSo() {
  var toi = XacThuc.layNguoiDung();
  if (!toi) return;

  document.getElementById('hs-ten').value = toi.ten;
  document.getElementById('hs-email').value = toi.email;
  document.getElementById('hs-sdt').value = toi.sdt;
  document.getElementById('hs-diachi').value = toi.diaChi;

  document.getElementById('form-ho-so').addEventListener('submit', function (e) {
    e.preventDefault();
    var ten = document.getElementById('hs-ten').value.trim();
    var sdt = document.getElementById('hs-sdt').value;
    var diaChi = document.getElementById('hs-diachi').value.trim();

    if (!/^[\p{L} ]{2,100}$/u.test(ten)) return hienThongBao('hs-thong-bao', 'Họ tên chỉ gồm chữ cái và khoảng trắng, từ 2 đến 100 ký tự.', true);
    if (sdt !== '' && !/^[0-9]{10}$/.test(sdt)) return hienThongBao('hs-thong-bao', 'Số điện thoại phải gồm đúng 10 chữ số.', true);
    if (diaChi.length > 200) return hienThongBao('hs-thong-bao', 'Địa chỉ tối đa 200 ký tự.', true);

    XacThuc.capNhatHoSo(ten, sdt, diaChi).then(function () {
      document.querySelectorAll('[data-nd="ten"]').forEach(function (o) { o.textContent = ten; });
      document.querySelectorAll('[data-nd="chu"]').forEach(function (o) { o.textContent = ten.charAt(0).toUpperCase(); });
      var lienKetTen = document.querySelector('.header-actions a[href="ho-so.html"]');
      if (lienKetTen) lienKetTen.textContent = ten;
      hienThongBao('hs-thong-bao', 'Đã lưu thông tin cá nhân.', false);
    }).catch(function (loi) { hienThongBao('hs-thong-bao', loi.message, true); });
  });

  document.getElementById('form-mat-khau').addEventListener('submit', function (e) {
    e.preventDefault();
    var cu = document.getElementById('mk-cu').value;
    var moi = document.getElementById('mk-moi').value;
    if (cu === '') return hienThongBao('mk-thong-bao', 'Vui lòng nhập mật khẩu hiện tại.', true);
    if (moi.length < 8) return hienThongBao('mk-thong-bao', 'Mật khẩu mới tối thiểu 8 ký tự.', true);
    if (moi !== document.getElementById('mk-moi2').value) return hienThongBao('mk-thong-bao', 'Mật khẩu nhập lại không khớp.', true);

    XacThuc.doiMatKhau(cu, moi).then(function () {
      e.target.reset();
      hienThongBao('mk-thong-bao', 'Đã đổi mật khẩu.', false);
    }).catch(function (loi) { hienThongBao('mk-thong-bao', loi.message, true); });
  });

  if (toi.vaiTro !== 'Customer') document.getElementById('khu-xoa-tai-khoan').style.display = 'none';
  document.getElementById('xoa-tai-khoan').addEventListener('click', function () {
    if (!confirm('Xóa tài khoản này? Không thể hoàn tác.')) return;
    XacThuc.xoaTaiKhoan().then(function () { location.href = '../../index.html'; })
      .catch(function (loi) { alert(loi.message); });
  });
}

XacThuc.sanSang.then(dinhKhoiTaoHoSo);
