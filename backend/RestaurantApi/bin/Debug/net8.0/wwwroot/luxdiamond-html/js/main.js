


var nutMenu = document.querySelector('.menu-toggle');
var danhSachMenu = document.getElementById('main-nav') || document.querySelector('.admin-side');

if (nutMenu && danhSachMenu) {
  nutMenu.addEventListener('click', function () {
    danhSachMenu.classList.toggle('open');
  });
}


document.querySelectorAll('#form-lien-he').forEach(function (bieuMau) {
  bieuMau.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!bieuMau.reportValidity()) return;
    var thongBao = document.getElementById('form-lien-he-status');
    var nutGui = bieuMau.querySelector('button[type="submit"]');
    nutGui.disabled = true;
    thongBao.hidden = false;
    thongBao.className = 'notice';
    thongBao.textContent = 'Đang gửi tin nhắn...';
    XacThuc.api('/api/contact-messages', {
      method: 'POST',
      body: {
        name: bieuMau.querySelector('[name="name"]').value.trim(),
        email: bieuMau.querySelector('[name="email"]').value.trim(),
        message: bieuMau.querySelector('[name="message"]').value.trim()
      }
    }).then(function (ketQua) {
      thongBao.textContent = ketQua.message;
      bieuMau.reset();
    }).catch(function (loi) {
      thongBao.className = 'notice error';
      thongBao.textContent = loi.message;
    }).finally(function () { nutGui.disabled = false; });
  });
});
function thongBaoLoi(o, noiDung) {
  o.addEventListener('invalid', function () {
    if (o.validity.valueMissing) o.setCustomValidity('Vui lòng nhập thông tin này.');
    else if (o.validity.patternMismatch || o.validity.typeMismatch) o.setCustomValidity(noiDung);
  });
  o.addEventListener('input', function () { o.setCustomValidity(''); });
}

document.querySelectorAll('input[type="tel"]').forEach(function (o) {
  o.setAttribute('inputmode', 'numeric');
  o.setAttribute('pattern', '[0-9]{10}');
  o.value = o.value.replace(/\D/g, '').slice(0, 10);
  o.addEventListener('input', function () {
    o.value = o.value.replace(/\D/g, '').slice(0, 10);
  });
  thongBaoLoi(o, 'Số điện thoại phải gồm đúng 10 chữ số.');
});

// ===== Đơn món: lưu trong trình duyệt =====
var KHOA_DON = 'luxdiamond-don-mon';
var SO_LUONG_TOI_DA = 20;

function docDon() {
  try {
    var duLieu = localStorage.getItem(KHOA_DON);
    if (duLieu === null) return [];
    var danhSach = JSON.parse(duLieu);
    if (!Array.isArray(danhSach)) throw new Error('Dữ liệu giỏ món không hợp lệ.');
    return danhSach;
  } catch (e) {
    alert('Không thể đọc giỏ món trong trình duyệt. Hãy bật quyền lưu trữ và tải lại trang.');
    throw e;
  }
}

function luuDon(danhSach) {
  try {
    localStorage.setItem(KHOA_DON, JSON.stringify(danhSach));
  } catch (e) {
    alert('Không thể lưu giỏ món trong trình duyệt. Hãy kiểm tra dung lượng lưu trữ.');
    throw e;
  }
}

function capNhatSoMon() {
  var oSo = document.getElementById('so-mon');
  if (!oSo) return;
  var tong = 0;
  docDon().forEach(function (mon) { tong += mon.sl; });
  oSo.textContent = tong;
  oSo.style.display = tong > 0 ? '' : 'none';
}

function themMon(ten, gia, id) {
  var danhSach = docDon();
  var mon = danhSach.filter(function (m) { return (id && m.id === id) || m.ten === ten; })[0];
  if (mon) {
    mon.id = id || mon.id;
    mon.gia = gia;
    mon.sl = Math.min(mon.sl + 1, SO_LUONG_TOI_DA);
  }
  else danhSach.push({ id: id, ten: ten, gia: gia, sl: 1 });
  luuDon(danhSach);
}

document.querySelectorAll('.dish-card:not(.sold-out) .dish-foot').forEach(function (chan) {
  var the = chan.closest('.dish-card');
  var ten = the.querySelector('h3').textContent;
  var gia = Number(chan.querySelector('.price').textContent.replace(/\D/g, ''));
  var id = Number(the.dataset.id) || null;
  var nut = document.createElement('button');
  nut.type = 'button';
  nut.className = 'btn btn-sm';
  nut.textContent = 'Thêm vào đơn';
  nut.addEventListener('click', function () {
    themMon(ten, gia, id);
    capNhatSoMon();
    nut.textContent = 'Đã thêm ✓';
    setTimeout(function () { nut.textContent = 'Thêm vào đơn'; }, 1000);
  });
  chan.appendChild(nut);
});

capNhatSoMon();
