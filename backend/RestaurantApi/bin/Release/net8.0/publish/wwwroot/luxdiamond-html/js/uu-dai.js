var UuDai = (function () {
  function dinhDangNgay(d) {
    function hai(n) { return ('0' + n).slice(-2); }
    return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate());
  }

  function homNay() { return dinhDangNgay(new Date()); }

  function ngayVN(chuoi) {
    var p = chuoi.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function kiemTraMa(ma) {
    return XacThuc.api('/api/promotions/check?code=' + encodeURIComponent(ma))
      .then(function (km) { return { khuyenMai: { ma: km.code, phanTram: km.percent } }; });
  }

  function layHang() {
    return Promise.all([
      XacThuc.api('/api/member/me'),
      XacThuc.api('/api/member-tiers')
    ]).then(function (ketQua) {
      var thanhVien = ketQua[0];
      return {
        hang: {
          ten: thanhVien.tier.name,
          chiTieu: thanhVien.tier.minSpend,
          uuDai: thanhVien.tier.discountPercent
        },
        chiTieu: thanhVien.spend,
        hangTiep: thanhVien.nextTier ? {
          ten: thanhVien.nextTier.name,
          chiTieu: thanhVien.nextTier.minSpend,
          uuDai: thanhVien.nextTier.discountPercent
        } : null,
        cacHang: ketQua[1].map(function (h) {
          return { ten: h.name, chiTieu: h.minSpend, uuDai: h.discountPercent };
        })
      };
    });
  }

  function tinhTien(tamTinh, hang, khuyenMai) {
    var giamHang = Math.round(tamTinh * hang.uuDai / 100);
    var giamMa = khuyenMai ? Math.round(tamTinh * khuyenMai.phanTram / 100) : 0;
    return {
      tamTinh: tamTinh,
      hang: hang,
      giamHang: giamHang,
      giamMa: giamMa,
      tong: Math.max(0, tamTinh - giamHang - giamMa)
    };
  }

  return {
    homNay: homNay,
    ngayVN: ngayVN,
    kiemTraMa: kiemTraMa,
    layHang: layHang,
    tinhTien: tinhTien
  };
})();
