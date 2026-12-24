var oLuoiNoiBat = document.querySelector('.section.container .grid');

function taoMonNoiBat(mon) {
  var the = document.createElement('article');
  the.className = 'dish-card' + (mon.isAvailable ? '' : ' sold-out');
  the.dataset.id = mon.id;
  var anh = document.createElement(mon.imageUrl ? 'img' : 'div');
  anh.className = 'dish-img' + (mon.imageUrl ? '' : ' dish-placeholder');
  if (mon.imageUrl) {
    anh.src = mon.imageUrl;
    anh.alt = mon.name;
  } else {
    var kyTu = document.createElement('span');
    kyTu.textContent = mon.name.charAt(0).toUpperCase();
    anh.appendChild(kyTu);
  }
  var than = document.createElement('div');
  than.className = 'dish-body';
  var danhMuc = document.createElement('p');
  danhMuc.className = 'dish-cat';
  danhMuc.textContent = mon.categoryName;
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
  gia.textContent = Number(mon.price).toLocaleString('vi-VN') + ' ₫';
  chan.appendChild(gia);
  if (mon.isAvailable) {
    var them = document.createElement('button');
    them.type = 'button';
    them.className = 'btn btn-sm';
    them.textContent = 'Thêm vào đơn';
    them.addEventListener('click', function () {
      themMon(mon.name, Number(mon.price), mon.id);
      capNhatSoMon();
      them.textContent = 'Đã thêm ✓';
      setTimeout(function () { them.textContent = 'Thêm vào đơn'; }, 1000);
    });
    chan.appendChild(them);
  } else {
    var het = document.createElement('span');
    het.className = 'tag-soldout';
    het.textContent = 'Tạm hết';
    chan.appendChild(het);
  }
  than.appendChild(danhMuc);
  than.appendChild(ten);
  than.appendChild(danhGia);
  than.appendChild(moTa);
  than.appendChild(chan);
  the.appendChild(anh);
  the.appendChild(than);
  return the;
}

XacThuc.api('/api/menu-items?featured=true').then(function (mon) {
  oLuoiNoiBat.innerHTML = '';
  mon.forEach(function (item) { oLuoiNoiBat.appendChild(taoMonNoiBat(item)); });
  if (!mon.length) {
    var p = document.createElement('p');
    p.className = 'notice';
    p.textContent = 'Chưa có món nổi bật.';
    oLuoiNoiBat.appendChild(p);
  }
}).catch(function (loi) {
  var p = document.createElement('p');
  p.className = 'notice error';
  p.textContent = loi.message;
  oLuoiNoiBat.innerHTML = '';
  oLuoiNoiBat.appendChild(p);
});
