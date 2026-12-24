function hienHangThanhVien(kq) {
  document.getElementById('hang-ten').textContent = kq.hang.ten + ' · ưu đãi ' + kq.hang.uuDai + '%';
  document.getElementById('hang-chi-tieu').textContent = Number(kq.chiTieu).toLocaleString('vi-VN') + ' ₫';
  var oChiTiet = document.getElementById('hang-chi-tiet');
  var oThanh = document.getElementById('hang-thanh');
  if (kq.hangTiep) {
    var doan = kq.hangTiep.chiTieu - kq.hang.chiTieu;
    var tienDaChi = kq.chiTieu - kq.hang.chiTieu;
    oThanh.style.width = Math.min(100, Math.max(0, tienDaChi / doan * 100)) + '%';
    oChiTiet.textContent = 'Chi tiêu thêm ' + Number(kq.hangTiep.chiTieu - kq.chiTieu).toLocaleString('vi-VN') +
      ' ₫ để lên hạng ' + kq.hangTiep.ten + '.';
  } else {
    oThanh.style.width = '100%';
    oChiTiet.textContent = 'Quý khách đang ở hạng cao nhất.';
  }
}
XacThuc.sanSang.then(function () {
  if (!XacThuc.layNguoiDung()) return;
  return UuDai.layHang().then(hienHangThanhVien).catch(function (loi) {
    document.getElementById('hang-chi-tiet').textContent = loi.message;
  });
});
