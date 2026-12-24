var oLuoiMon = document.querySelector('.grid');
var oTabs = document.querySelector('.tabs');
var oTimKiem = document.getElementById('tim-mon');
var thongBaoTrong = document.getElementById('khong-co');
var danhMucDangChon = 'all';
var cacMon = [];

function dinhDangTien(so) {
  return Number(so).toLocaleString('vi-VN') + ' ₫';
}

function taoTheMon(mon) {
  var the = document.createElement('article');
  the.className = 'dish-card' + (mon.isAvailable ? '' : ' sold-out');
  the.dataset.cat = mon.categoryName;
  the.dataset.id = mon.id;
  var anh = document.createElement(mon.imageUrl ? 'img' : 'div');
  anh.className = 'dish-img' + (mon.imageUrl ? '' : ' dish-placeholder');
  if (mon.imageUrl) {
    anh.src = mon.imageUrl;
    anh.alt = mon.name;
  } else {
    var chu = document.createElement('span');
    chu.textContent = mon.name.charAt(0).toUpperCase();
    anh.appendChild(chu);
  }
  the.appendChild(anh);

  var than = document.createElement('div');
  than.className = 'dish-body';
  var nhan = document.createElement('p');
  nhan.className = 'dish-cat';
  nhan.textContent = mon.categoryName;
  var ten = document.createElement('h3');
  ten.textContent = mon.name;
  var danhGia = document.createElement('p');
  danhGia.className = 'dish-rating';
  danhGia.textContent = Number(mon.reviewCount) > 0
    ? '★ ' + Number(mon.averageRating).toFixed(1) + ' · ' + mon.reviewCount + ' đánh giá'
    : 'Chưa có đánh giá';
  var moTa = document.createElement('p');
  moTa.className = 'dish-desc';
  moTa.textContent = mon.description || '';
  var chan = document.createElement('div');
  chan.className = 'dish-foot';
  var gia = document.createElement('span');
  gia.className = 'price';
  gia.textContent = dinhDangTien(mon.price);
  chan.appendChild(gia);

  if (mon.isAvailable) {
    var nut = document.createElement('button');
    nut.type = 'button';
    nut.className = 'btn btn-sm';
    nut.textContent = 'Thêm vào đơn';
    nut.addEventListener('click', function () {
      themMon(mon.name, Number(mon.price), mon.id);
      capNhatSoMon();
      nut.textContent = 'Đã thêm ✓';
      setTimeout(function () { nut.textContent = 'Thêm vào đơn'; }, 1000);
    });
    chan.appendChild(nut);
  } else {
    var hetMon = document.createElement('span');
    hetMon.className = 'tag-soldout';
    hetMon.textContent = 'Tạm hết';
    chan.appendChild(hetMon);
  }
  than.appendChild(nhan);
  than.appendChild(ten);
  than.appendChild(danhGia);
  than.appendChild(moTa);
  than.appendChild(chan);
  the.appendChild(than);
  return the;
}

function veTabs(danhSachDanhMuc) {
  oTabs.innerHTML = '';
  [{ name: 'Tất cả', filter: 'all' }].concat(danhSachDanhMuc.map(function (dm) {
    return { name: dm.name, filter: dm.name };
  })).forEach(function (dm) {
    var nut = document.createElement('button');
    nut.type = 'button';
    nut.textContent = dm.name;
    nut.dataset.cat = dm.filter;
    if (dm.filter === 'all') nut.className = 'on';
    nut.addEventListener('click', function () {
      oTabs.querySelectorAll('button').forEach(function (n) { n.classList.remove('on'); });
      nut.classList.add('on');
      danhMucDangChon = nut.dataset.cat;
      locMon();
    });
    oTabs.appendChild(nut);
  });
}

function locMon() {
  var tuKhoa = oTimKiem.value.trim().toLocaleLowerCase();
  var soMonHienThi = 0;
  cacMon.forEach(function (the) {
    var dungDanhMuc = danhMucDangChon === 'all' || the.dataset.cat === danhMucDangChon;
    var dungTuKhoa = the.textContent.toLocaleLowerCase().indexOf(tuKhoa) !== -1;
    the.style.display = dungDanhMuc && dungTuKhoa ? '' : 'none';
    if (dungDanhMuc && dungTuKhoa) soMonHienThi++;
  });
  thongBaoTrong.style.display = soMonHienThi === 0 ? 'block' : 'none';
}

XacThuc.api('/api/categories').then(function (danhMuc) {
  return XacThuc.api('/api/menu-items').then(function (mon) {
    veTabs(danhMuc);
    oLuoiMon.innerHTML = '';
    mon.forEach(function (m) { oLuoiMon.appendChild(taoTheMon(m)); });
    cacMon = Array.prototype.slice.call(oLuoiMon.querySelectorAll('.dish-card'));
    oTimKiem.addEventListener('input', locMon);
    locMon();
  });
}).catch(function (loi) {
  thongBaoTrong.style.display = 'block';
  thongBaoTrong.textContent = loi.message;
});
