var oDanhSachTinLienHe = document.getElementById('contact-message-list');
var oTrangThaiHopThu = document.getElementById('contact-inbox-status');
var dangTaiTinLienHe = false;

function veTinLienHe(danhSach) {
  oDanhSachTinLienHe.innerHTML = '';
  if (!danhSach.length) {
    var rong = document.createElement('p');
    rong.className = 'notice';
    rong.textContent = 'Chưa có tin nhắn liên hệ.';
    oDanhSachTinLienHe.appendChild(rong);
    return;
  }

  danhSach.forEach(function (tin) {
    var the = document.createElement('article');
    the.className = 'card contact-message-card';
    var dauThe = document.createElement('header');
    var nguoiGui = document.createElement('strong');
    nguoiGui.textContent = tin.name;
    var trangThai = document.createElement('span');
    trangThai.className = 'status ' + (tin.isRead ? 'tone-muted' : 'tone-warn');
    trangThai.textContent = tin.isRead ? 'Đã đọc' : 'Chưa đọc';
    dauThe.appendChild(nguoiGui);
    dauThe.appendChild(trangThai);

    var thongTin = document.createElement('p');
    thongTin.className = 'muted';
    var email = document.createElement('a');
    email.href = 'mailto:' + encodeURIComponent(tin.email);
    email.textContent = tin.email;
    var lucGui = document.createElement('time');
    lucGui.dateTime = tin.createdAt;
    lucGui.textContent = ' · ' + new Date(tin.createdAt).toLocaleString('vi-VN');
    thongTin.appendChild(email);
    thongTin.appendChild(lucGui);

    var noiDung = document.createElement('p');
    noiDung.className = 'contact-message-content';
    noiDung.textContent = tin.message;
    the.appendChild(dauThe);
    the.appendChild(thongTin);
    the.appendChild(noiDung);

    if (!tin.isRead) {
      var nutDaDoc = document.createElement('button');
      nutDaDoc.type = 'button';
      nutDaDoc.className = 'btn btn-ghost btn-sm';
      nutDaDoc.textContent = 'Đánh dấu đã đọc';
      nutDaDoc.addEventListener('click', function () {
        nutDaDoc.disabled = true;
        XacThuc.api('/api/contact-messages/' + tin.id + '/read', { method: 'PATCH' })
          .then(taiTinLienHe)
          .catch(function (loi) {
            oTrangThaiHopThu.textContent = loi.message;
            oTrangThaiHopThu.className = 'notice error';
            nutDaDoc.disabled = false;
          });
      });
      the.appendChild(nutDaDoc);
    }
    oDanhSachTinLienHe.appendChild(the);
  });
}

function taiTinLienHe() {
  if (dangTaiTinLienHe) return Promise.resolve();
  dangTaiTinLienHe = true;
  return XacThuc.api('/api/contact-messages', { cache: 'no-store' })
    .then(function (danhSach) {
      veTinLienHe(danhSach);
      var chuaDoc = danhSach.filter(function (tin) { return !tin.isRead; }).length;
      var huyHieu = document.querySelector('.contact-notification-count');
      if (huyHieu) {
        huyHieu.textContent = '(' + chuaDoc + ')';
        huyHieu.hidden = chuaDoc === 0;
        huyHieu.title = chuaDoc + ' tin liên hệ chưa đọc';
      }
      oTrangThaiHopThu.textContent = chuaDoc + ' tin chưa đọc · Cập nhật ' + new Date().toLocaleTimeString('vi-VN');
      oTrangThaiHopThu.className = 'notice';
    })
    .catch(function (loi) {
      oTrangThaiHopThu.textContent = loi.message;
      oTrangThaiHopThu.className = 'notice error';
    })
    .finally(function () { dangTaiTinLienHe = false; });
}

XacThuc.sanSang.then(function () {
  taiTinLienHe();
  window.setInterval(taiTinLienHe, 30000);
});
