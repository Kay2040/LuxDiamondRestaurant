var XacThuc = (function () {
  var TEN_VAI_TRO = { Customer: 'Khách hàng', Staff: 'Nhân viên', Admin: 'Quản trị viên' };
  var QUYEN_TRANG_QUAN_TRI = {
    'don-hang.html': ['Staff', 'Admin'],
    'dat-ban.html': ['Staff', 'Admin'],
    'ban.html': ['Staff', 'Admin'],
    'mon-an.html': ['Staff', 'Admin'],
    'index.html': ['Admin'],
    'danh-muc.html': ['Admin'],
    'khach-hang.html': ['Admin'],
    'nhan-vien.html': ['Admin'],
    'khuyen-mai.html': ['Admin'],
    'doanh-thu.html': ['Admin'],
    'lien-he.html': ['Staff', 'Admin']
  };
  var TRANG_CAN_DANG_NHAP = ['dat-ban.html', 'dat-mon.html', 'don-hang.html', 'ho-so.html'];
  var nguoiDung = null;
  var loiKhoiTao = null;

  function goiApi(duongDan, tuyChon) {
    tuyChon = tuyChon || {};
    var headers = { Accept: 'application/json' };
    if (tuyChon.body !== undefined) headers['Content-Type'] = 'application/json';
    Object.keys(tuyChon.headers || {}).forEach(function (khoa) { headers[khoa] = tuyChon.headers[khoa]; });
    return fetch(duongDan, {
      method: tuyChon.method || 'GET',
      credentials: 'same-origin',
      headers: headers,
      cache: tuyChon.cache,
      body: tuyChon.body === undefined ? undefined : JSON.stringify(tuyChon.body)
    }).then(function (phanHoi) {
      if (phanHoi.status === 204) return null;
      return phanHoi.text().then(function (chu) {
        var duLieu = null;
        if (chu) {
          try { duLieu = JSON.parse(chu); } catch (e) { duLieu = { message: chu }; }
        }
        if (!phanHoi.ok) {
          var loi = new Error(duLieu && duLieu.message ? duLieu.message : 'Yêu cầu không thành công (' + phanHoi.status + ').');
          loi.status = phanHoi.status;
          throw loi;
        }
        return duLieu;
      });
    }).catch(function (loi) {
      if (loi.status) throw loi;
      throw new Error('Không thể kết nối máy chủ. Hãy mở website từ ứng dụng backend và kiểm tra MySQL.');
    });
  }

  function chuanHoaNguoiDung(nguoi) {
    return nguoi ? {
      id: nguoi.id,
      ten: nguoi.fullName,
      email: nguoi.email,
      sdt: nguoi.phone || '',
      diaChi: nguoi.address || '',
      vaiTro: nguoi.role,
      ngaySinh: nguoi.birthDate
    } : null;
  }

  function layNguoiDung() { return nguoiDung; }

  function dangNhap(email, matKhau) {
    return goiApi('/api/auth/login', { method: 'POST', body: { email: email, password: matKhau } })
      .then(function (nguoi) { nguoiDung = chuanHoaNguoiDung(nguoi); return nguoiDung; });
  }

  function dangKy(ten, email, sdt, ngaySinh, matKhau) {
    return goiApi('/api/auth/register', {
      method: 'POST',
      body: { fullName: ten, email: email, phone: sdt || null, birthDate: ngaySinh, password: matKhau }
    }).then(function (nguoi) { nguoiDung = chuanHoaNguoiDung(nguoi); return nguoiDung; });
  }

  function dangXuat() {
    return goiApi('/api/auth/logout', { method: 'POST' }).then(function () { nguoiDung = null; });
  }

  function capNhatHoSo(ten, sdt, diaChi) {
    return goiApi('/api/auth/profile', { method: 'PUT', body: { fullName: ten, phone: sdt || null, address: diaChi || null } })
      .then(function (nguoi) { nguoiDung = chuanHoaNguoiDung(nguoi); return nguoiDung; });
  }

  function doiMatKhau(matKhauCu, matKhauMoi) {
    return goiApi('/api/auth/password', { method: 'PUT', body: { currentPassword: matKhauCu, newPassword: matKhauMoi } });
  }

  function xoaTaiKhoan() {
    return goiApi('/api/auth/me', { method: 'DELETE' }).then(function () { nguoiDung = null; });
  }

  var duongDan = location.pathname;
  var trang = duongDan.split('/').pop() || 'index.html';
  var laAdmin = duongDan.indexOf('/admin/') !== -1;
  var laFront = duongDan.indexOf('/fontent-html/') !== -1;
  var gocWebsite = laAdmin || laFront ? '../../' : '';
  var gocAdmin = laAdmin ? '' : laFront ? '../admin/' : 'luxdiamond-html/admin/';
  var biChan = false;

  function trangChu() { return gocWebsite + 'index.html'; }
  function trangHoSo() {
    return laAdmin ? '../fontent-html/ho-so.html' : laFront ? 'ho-so.html' : 'luxdiamond-html/fontent-html/ho-so.html';
  }

  function taoNut(thanhPhan, lop, chu, giaTri) {
    var o = document.createElement(thanhPhan);
    o.className = lop;
    o.textContent = chu;
    if (thanhPhan === 'a') o.href = giaTri;
    return o;
  }

  function chuyenTrang(url) {
    document.documentElement.style.display = 'none';
    location.replace(url);
  }

  function hienLoiGoiApi(loi) {
    var thongBao = document.createElement('p');
    thongBao.className = 'notice error';
    thongBao.textContent = loi.message;
    document.body.insertBefore(thongBao, document.body.firstChild);
  }

  function capNhatDauTrang() {
    var nutDangNhap = document.querySelector('.header-actions a[href="dang-nhap.html"], .header-actions a[href="luxdiamond-html/fontent-html/dang-nhap.html"]');
    if (!nutDangNhap || !nguoiDung) return;
    var khung = nutDangNhap.parentNode;
    nutDangNhap.remove();
    khung.appendChild(taoNut('a', 'text-link', nguoiDung.ten, trangHoSo()));
    if (nguoiDung.vaiTro !== 'Customer') {
      khung.appendChild(taoNut('a', 'text-link', 'Quản trị', nguoiDung.vaiTro === 'Admin' ? gocAdmin + 'index.html' : gocAdmin + 'don-hang.html'));
    }
    var nutThoat = taoNut('button', 'btn btn-ghost btn-sm', 'Đăng xuất');
    nutThoat.type = 'button';
    nutThoat.addEventListener('click', function () {
      dangXuat().then(function () { location.href = trangChu(); }).catch(function (loi) { alert(loi.message); });
    });
    khung.appendChild(nutThoat);
  }

  function duocPhep(tenTrang, vaiTro) {
    return (QUYEN_TRANG_QUAN_TRI[tenTrang] || []).indexOf(vaiTro) !== -1;
  }

  function capNhatKhuQuanTri() {
    var vaiTro = nguoiDung ? nguoiDung.vaiTro : '';
    var navQuanTri = document.querySelector('.admin-side nav');
    var lienKetTinLienHe = navQuanTri && navQuanTri.querySelector('a[href="lien-he.html"]');
    if (navQuanTri && !lienKetTinLienHe) {
      lienKetTinLienHe = taoNut('a', '', 'Tin liên hệ', 'lien-he.html');
      navQuanTri.appendChild(lienKetTinLienHe);
    }
    if (lienKetTinLienHe) {
      var huyHieuTinMoi = lienKetTinLienHe.querySelector('.contact-notification-count');
      if (!huyHieuTinMoi) {
        huyHieuTinMoi = document.createElement('span');
        huyHieuTinMoi.className = 'contact-notification-count';
        lienKetTinLienHe.appendChild(huyHieuTinMoi);
      }
      function capNhatSoTinChuaDoc() {
        goiApi('/api/contact-messages/unread-count', { cache: 'no-store' }).then(function (ketQua) {
          huyHieuTinMoi.textContent = '(' + ketQua.count + ')';
          huyHieuTinMoi.hidden = ketQua.count === 0;
          huyHieuTinMoi.title = ketQua.count + ' tin liên hệ chưa đọc';
        }).catch(function (loi) {
          huyHieuTinMoi.textContent = '(!)';
          huyHieuTinMoi.hidden = false;
          huyHieuTinMoi.title = 'Không thể cập nhật số tin liên hệ: ' + loi.message;
          console.error('Không thể tải số tin liên hệ chưa đọc.', loi);
        });
      }
      capNhatSoTinChuaDoc();
      window.setInterval(capNhatSoTinChuaDoc, 30000);
    }
    document.querySelectorAll('.admin-side nav a').forEach(function (a) {
      if (!duocPhep(a.getAttribute('href'), vaiTro)) a.style.display = 'none';
    });
    var brand = document.querySelector('.admin-side .brand');
    if (brand && vaiTro === 'Staff') brand.href = 'don-hang.html';
    var oNguoi = document.querySelector('.admin-user');
    if (oNguoi && nguoiDung) {
      oNguoi.textContent = nguoiDung.ten + ' · ' + TEN_VAI_TRO[vaiTro];
      var nutThoat = taoNut('button', 'btn btn-ghost btn-sm', 'Đăng xuất');
      nutThoat.type = 'button';
      nutThoat.addEventListener('click', function () {
        dangXuat().then(function () { location.href = trangChu(); }).catch(function (loi) { alert(loi.message); });
      });
      oNguoi.parentNode.appendChild(nutThoat);
    }
    if (biChan) {
      var vung = document.querySelector('.admin-section');
      if (!vung) return;
      vung.innerHTML = '<div class="admin-head"><div><h1>Không có quyền truy cập</h1></div></div><div class="notice error"></div>';
      vung.querySelector('.notice').textContent = 'Tài khoản ' + TEN_VAI_TRO[vaiTro] + ' không được phép xem trang này.';
      vung.querySelector('.notice').appendChild(taoNut('a', 'text-link', ' Về trang được phép', vaiTro === 'Staff' ? 'don-hang.html' : trangChu()));
    }
  }

  function dienThongTin() {
    if (!nguoiDung) return;
    document.querySelectorAll('[data-nd]').forEach(function (o) {
      var loai = o.dataset.nd;
      if (loai === 'ten') o.textContent = nguoiDung.ten;
      if (loai === 'chu') o.textContent = nguoiDung.ten.charAt(0).toUpperCase();
      if (loai === 'ten-o') o.value = nguoiDung.ten;
      if (loai === 'email') o.value = nguoiDung.email;
      if (loai === 'sdt') o.value = nguoiDung.sdt;
    });
  }

  function hienLoi(o, noiDung) {
    o.textContent = noiDung;
    o.style.display = 'block';
  }

  function chuyenSauDangNhap(tk) {
    var tiep = new URLSearchParams(location.search).get('tiep');
    var hopLe = tiep && /^[a-z0-9\/-]+\.html$/.test(tiep);
    location.href = hopLe ? (tiep.indexOf('admin/') === 0 ? '../' + tiep : tiep) :
      (tk.vaiTro === 'Admin' ? gocAdmin + 'index.html' : tk.vaiTro === 'Staff' ? gocAdmin + 'don-hang.html' : trangChu());
  }

  function khoiTaoBieuMau() {
    var formDangNhap = document.getElementById('form-dang-nhap');
    if (formDangNhap) formDangNhap.addEventListener('submit', function (e) {
      e.preventDefault();
      dangNhap(document.getElementById('dn-email').value, document.getElementById('dn-mk').value)
        .then(chuyenSauDangNhap)
        .catch(function (loi) { hienLoi(document.getElementById('dn-loi'), loi.message); });
    });

    var formDangKy = document.getElementById('form-dang-ky');
    if (formDangKy) formDangKy.addEventListener('submit', function (e) {
      e.preventDefault();
      var oLoi = document.getElementById('dk-loi');
      var mk = document.getElementById('dk-mk').value;
      if (mk.length < 8) return hienLoi(oLoi, 'Mật khẩu tối thiểu 8 ký tự.');
      if (mk !== document.getElementById('dk-mk2').value) return hienLoi(oLoi, 'Mật khẩu nhập lại không khớp.');
      dangKy(
        document.getElementById('dk-ten').value,
        document.getElementById('dk-email').value,
        document.getElementById('dk-sdt').value,
        document.getElementById('dk-ngaysinh').value,
        mk
      ).then(chuyenSauDangNhap).catch(function (loi) { hienLoi(oLoi, loi.message); });
    });
  }

  var sanSang = goiApi('/api/auth/me').then(function (nguoi) {
    nguoiDung = chuanHoaNguoiDung(nguoi);
  }).catch(function (loi) {
    if (loi.status !== 401) loiKhoiTao = loi;
  });
  var domSanSang = document.readyState === 'loading'
    ? new Promise(function (resolve) { document.addEventListener('DOMContentLoaded', resolve, { once: true }); })
    : Promise.resolve();

  sanSang.then(function () { return domSanSang; }).then(function () {
    if (loiKhoiTao) {
      hienLoiGoiApi(loiKhoiTao);
      return;
    }
    if (laAdmin) {
      if (!nguoiDung) return chuyenTrang('../fontent-html/dang-nhap.html?tiep=' + encodeURIComponent('admin/' + trang));
      biChan = !duocPhep(trang, nguoiDung.vaiTro);
      capNhatKhuQuanTri();
    } else {
      if (TRANG_CAN_DANG_NHAP.indexOf(trang) !== -1 && !nguoiDung)
        return chuyenTrang('dang-nhap.html?tiep=' + encodeURIComponent(trang));
      capNhatDauTrang();
    }
    dienThongTin();
    khoiTaoBieuMau();
  });

  return {
    TEN_VAI_TRO: TEN_VAI_TRO,
    api: goiApi,
    sanSang: sanSang,
    layNguoiDung: layNguoiDung,
    dangXuat: dangXuat,
    capNhatHoSo: capNhatHoSo,
    doiMatKhau: doiMatKhau,
    xoaTaiKhoan: xoaTaiKhoan
  };
})();
