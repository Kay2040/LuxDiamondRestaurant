var DuLieu = (function () {
  function taoNut(chu, lop, khiBam) {
    var nut = document.createElement('button');
    nut.type = 'button';
    nut.className = lop;
    nut.textContent = chu;
    nut.addEventListener('click', khiBam);
    return nut;
  }

  function taoBang(cot, hang) {
    var khung = document.createElement('div');
    khung.className = 'table-wrap';
    var bang = document.createElement('table');
    bang.className = 'data-table';
    var trDau = document.createElement('tr');
    cot.forEach(function (tenCot) {
      var th = document.createElement('th');
      th.textContent = tenCot;
      trDau.appendChild(th);
    });
    var thead = document.createElement('thead');
    thead.appendChild(trDau);
    var tbody = document.createElement('tbody');
    if (!hang.length) {
      var trong = document.createElement('tr');
      var oTrong = document.createElement('td');
      oTrong.colSpan = cot.length;
      oTrong.textContent = 'Chưa có dữ liệu';
      trong.appendChild(oTrong);
      tbody.appendChild(trong);
    }
    hang.forEach(function (dong) {
      var tr = document.createElement('tr');
      dong.forEach(function (giaTri) {
        var td = document.createElement('td');
        if (giaTri instanceof Node) td.appendChild(giaTri);
        else td.textContent = giaTri;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    bang.appendChild(thead);
    bang.appendChild(tbody);
    khung.appendChild(bang);
    return khung;
  }

  return { taoNut: taoNut, taoBang: taoBang };
})();
