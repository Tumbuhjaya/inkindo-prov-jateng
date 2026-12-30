/* Halaman iuran: filter tahun, total, grafik target/realisasi, dan pembagian per kualifikasi.
   Data dari isine/iuran.js: [{ tahun, kualifikasi, target, realisasi }] */
(function () {
  'use strict';
  var R = window.IURAN_REKAP, U = window.INKINDO, angka = U.angka;
  var $ = function (id) { return document.getElementById(id); };
  /* Satu rona dari muda ke tua, mengikuti urutan kualifikasi */
  var KUAL = [['K', 'Kecil', '#58a9dd'], ['M', 'Menengah', '#0072bc'], ['B', 'Besar', '#004a7c']];
  var SERI = [['target', 'Target', '#c2571a'], ['realisasi', 'Realisasi', '#0072bc']];
  function rupiah(n) { return 'Rp' + angka(n); }
  function persenDari(n, total) { return total ? (n / total * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%' : '0%'; }
  function jumlah(d, k) { return d.reduce(function (a, x) { return a + x[k]; }, 0); }

  var TAHUN = R.map(function (x) { return x.tahun; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
  var perTahun = TAHUN.map(function (t) {
    var d = R.filter(function (x) { return x.tahun === t; });
    return { tahun: t, target: jumlah(d, 'target'), realisasi: jumlah(d, 'realisasi') };
  });
  function bacaTahun() { var t = Number(new URLSearchParams(location.search).get('tahun')); return TAHUN.indexOf(t) >= 0 ? t : 0; }
  var pilihan = bacaTahun(); /* 0 = semua tahun */

  $('iuranTahun').innerHTML = [0].concat(TAHUN).map(function (t) { return '<button type="button" data-tahun="' + t + '">' + (t || 'Semua tahun') + '</button>'; }).join('');
  $('iuranTabel').innerHTML = perTahun.map(function (x) {
    return '<tr><th scope="row">' + x.tahun + '</th><td>' + rupiah(x.target) + '</td><td>' + rupiah(x.realisasi) + '</td><td>' + rupiah(x.target - x.realisasi) + '</td></tr>';
  }).join('');

  /* ---------- Grafik garis: digambar sesuai lebar wadah supaya teks tidak mengecil di HP ---------- */
  var wadah = $('iuranGrafik'), info = document.createElement('div'), letak = [], T = 340, ATAS = 16, BAWAH = 34, KIRI = 62;
  info.className = 'iuran-info'; info.hidden = true;
  function langkahSumbu(maks) {
    var kasar = maks / 4, p = Math.pow(10, Math.floor(Math.log(kasar) / Math.LN10));
    return [1, 2, 2.5, 5, 10].map(function (x) { return x * p; }).find(function (x) { return x >= kasar; });
  }
  function ringkas(n) { return n >= 1e9 ? angka(n / 1e9) + ' M' : n ? angka(n / 1e6) + ' jt' : '0'; }
  function grafik() {
    var L = wadah.clientWidth; if (!L) return;
    var maks = Math.max.apply(null, perTahun.map(function (x) { return Math.max(x.target, x.realisasi); })) || 1;
    var step = langkahSumbu(maks), atas = Math.ceil(maks / step) * step, n = TAHUN.length;
    var lebar = L - KIRI - 28, x = function (i) { return KIRI + 14 + (n < 2 ? lebar / 2 : i * lebar / (n - 1)); };
    var y = function (v) { return ATAS + (1 - v / atas) * (T - ATAS - BAWAH); };
    var s = '<svg height="' + T + '" viewBox="0 0 ' + L + ' ' + T + '" role="img" tabindex="0" aria-label="Grafik target dan realisasi iuran ' + TAHUN[0] + ' sampai ' + TAHUN[n - 1] + '. Gunakan panah kiri dan kanan untuk membaca per tahun; angka lengkap ada di tabel.">';
    for (var v = 0; v <= atas; v += step) s += '<line x1="' + KIRI + '" x2="' + L + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#cbdde7"/><text x="' + (KIRI - 10) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + ringkas(v) + '</text>';
    letak = TAHUN.map(function (t, i) { return x(i); });
    var tiap = Math.ceil(n * 46 / lebar);
    TAHUN.forEach(function (t, i) {
      if (t === pilihan) s += '<line x1="' + x(i) + '" x2="' + x(i) + '" y1="' + ATAS + '" y2="' + y(0) + '" stroke="#4a6375"/>';
      if ((n - 1 - i) % tiap === 0 || t === pilihan) s += '<text x="' + x(i) + '" y="' + (T - 10) + '" text-anchor="middle"' + (t === pilihan ? ' class="pilih"' : '') + '>' + t + '</text>';
    });
    s += '<line class="bidik" y1="' + ATAS + '" y2="' + y(0) + '" stroke="#7f9bab" visibility="hidden"/>';
    function garis(k) { return perTahun.map(function (d, i) { return x(i) + ',' + y(d[k]); }); }
    s += '<polygon class="celah" fill="#57c5d0" points="' + garis('target').concat(garis('realisasi').reverse()).join(' ') + '"/>';
    SERI.forEach(function (k) {
      s += '<g class="seri" data-seri="' + k[0] + '"><polyline fill="none" stroke="' + k[2] + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="' + perTahun.map(function (d, i) { return x(i) + ',' + y(d[k[0]]); }).join(' ') + '"/>' +
        perTahun.map(function (d, i) { return '<circle cx="' + x(i) + '" cy="' + y(d[k[0]]) + '" r="' + (d.tahun === pilihan ? 7 : 5) + '" fill="' + k[2] + '" stroke="#fff" stroke-width="2"/>'; }).join('') + '</g>';
    });
    wadah.innerHTML = s + '</svg>';
    info.hidden = true; wadah.appendChild(info);
  }
  var sorot = -1;
  function bidik(i) {
    sorot = i;
    var g = wadah.querySelector('.bidik');
    info.hidden = i < 0; g.setAttribute('visibility', i < 0 ? 'hidden' : 'visible');
    if (i < 0) return;
    var d = perTahun[i];
    g.setAttribute('x1', letak[i]); g.setAttribute('x2', letak[i]);
    info.innerHTML = '<div>' + d.tahun + '</div>' + SERI.map(function (k) { return '<div><i style="background:' + k[2] + '"></i><b>' + rupiah(d[k[0]]) + '</b> ' + k[1].toLowerCase() + '</div>'; }).join('') +
      '<div><b>' + rupiah(d.target - d.realisasi) + '</b> tunggakan</div>';
    var kiri = letak[i] + 14;
    if (kiri + info.offsetWidth > wadah.clientWidth) kiri = letak[i] - 14 - info.offsetWidth;
    info.style.left = Math.max(0, Math.min(kiri, wadah.clientWidth - info.offsetWidth)) + 'px';
    /* Di antara kedua garis dan dasar grafik, supaya garis tetap terlihat */
    info.style.top = T - BAWAH - info.offsetHeight - 10 + 'px';
  }
  function terdekat(e) {
    var px = e.clientX - wadah.getBoundingClientRect().left, b = 0;
    letak.forEach(function (x, i) { if (Math.abs(x - px) < Math.abs(letak[b] - px)) b = i; });
    return b;
  }
  ['pointermove', 'pointerdown'].forEach(function (n) { wadah.addEventListener(n, function (e) { bidik(terdekat(e)); }); });
  wadah.addEventListener('pointerleave', function () { bidik(-1); });
  wadah.addEventListener('focusin', function () { if (sorot < 0) bidik(TAHUN.length - 1); });
  wadah.addEventListener('focusout', function () { bidik(-1); });
  wadah.addEventListener('keydown', function (e) {
    var g = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!g) return;
    e.preventDefault(); bidik(Math.max(0, Math.min(TAHUN.length - 1, sorot + g)));
  });

  /* Menyorot kartu total ikut menonjolkan garisnya di grafik; tunggakan = celah di antara kedua garis */
  document.querySelectorAll('.iuran-total [data-seri]').forEach(function (k) {
    k.addEventListener('pointerenter', function () { wadah.dataset.sorot = k.dataset.seri; });
    k.addEventListener('pointerleave', function () { delete wadah.dataset.sorot; });
  });

  /* ---------- Angka total berjalan dari nilai lama ke nilai baru ---------- */
  var diam = window.matchMedia('(prefers-reduced-motion: reduce)').matches, nilai = {}, jalan = {}, batas = {};
  function hitungNaik(id, ke) {
    var dari = nilai[id] || 0, mulai;
    function selesai() { cancelAnimationFrame(jalan[id]); nilai[id] = ke; $(id).textContent = rupiah(ke); }
    cancelAnimationFrame(jalan[id]); clearTimeout(batas[id]);
    if (diam) return selesai();
    /* Pengaman: di perangkat lambat atau tab latar, nilai akhir tetap tampil tepat waktu */
    batas[id] = setTimeout(selesai, 1000);
    function langkah(t) {
      mulai = mulai || t;
      var p = Math.min(1, (t - mulai) / 900);
      nilai[id] = p < 1 ? Math.round(dari + (ke - dari) * (1 - Math.pow(1 - p, 3))) : ke;
      $(id).textContent = rupiah(nilai[id]);
      if (p < 1) jalan[id] = requestAnimationFrame(langkah);
    }
    jalan[id] = requestAnimationFrame(langkah);
  }
  function porsi(seri, bagian, teks) {
    var k = document.querySelector('.iuran-total [data-seri=' + seri + ']');
    k.style.setProperty('--porsi', bagian);
    k.querySelector('.iuran-ket').textContent = teks;
  }

  /* ---------- Lingkaran per kualifikasi ---------- */
  function lingkaran(d) {
    var total = jumlah(d, 'realisasi'), sudut = 0;
    var bagian = KUAL.map(function (k) { return { nama: k[1], warna: k[2], n: jumlah(d.filter(function (x) { return x.kualifikasi === k[0]; }), 'realisasi') }; });
    function persen(n) { return persenDari(n, total); }
    function titik(a, r) { return (150 + r * Math.sin(a)).toFixed(2) + ' ' + (150 - r * Math.cos(a)).toFixed(2); }
    $('iuranPie').innerHTML = '<svg viewBox="0 0 300 300" role="img" aria-label="' + bagian.map(function (b) { return b.nama + ' ' + persen(b.n); }).join(', ') + '">' + bagian.map(function (b) {
      if (!b.n) return '';
      if (b.n === total) return '<circle cx="150" cy="150" r="145" fill="' + b.warna + '"/>';
      var a = sudut, z = sudut += b.n / total * 2 * Math.PI;
      return '<path d="M150 150L' + titik(a, 145) + 'A145 145 0 ' + (z - a > Math.PI ? 1 : 0) + ' 1 ' + titik(z, 145) + 'Z" fill="' + b.warna + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"><title>' + b.nama + ': ' + persen(b.n) + ', ' + rupiah(b.n) + '</title></path>';
    }).join('') + '</svg>';
    $('iuranKual').innerHTML = bagian.map(function (b) { return '<li><i style="background:' + b.warna + '"></i>' + b.nama + '<b>' + persen(b.n) + '</b><span>' + rupiah(b.n) + '</span></li>'; }).join('');
  }

  function gambar() {
    var d = R.filter(function (x) { return !pilihan || x.tahun === pilihan; }), target = jumlah(d, 'target'), realisasi = jumlah(d, 'realisasi');
    var periode = pilihan ? 'tahun ' + pilihan : 'tahun ' + TAHUN[0] + (TAHUN.length > 1 ? '\u2013' + TAHUN[TAHUN.length - 1] : '');
    $('iuranTahun').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', Number(b.dataset.tahun) === pilihan); });
    $('iuranPeriode').textContent = 'Rekap iuran ' + periode;
    hitungNaik('totalTarget', target); hitungNaik('totalRealisasi', realisasi); hitungNaik('totalTunggakan', target - realisasi);
    porsi('target', target ? 1 : 0, 'Seluruh tagihan ' + periode);
    porsi('realisasi', target ? realisasi / target : 0, persenDari(realisasi, target) + ' dari target');
    porsi('tunggakan', target ? (target - realisasi) / target : 0, persenDari(target - realisasi, target) + ' dari target');
    $('ketKual').textContent = 'Iuran yang sudah dibayar, ' + periode + '.';
    grafik(); lingkaran(d);
  }
  $('iuranTahun').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tahun]'); if (!b) return;
    pilihan = Number(b.dataset.tahun); gambar();
    history.replaceState(null, '', location.pathname + (pilihan ? '?tahun=' + pilihan : ''));
  });
  gambar();
  if ('ResizeObserver' in window) { var lama = wadah.clientWidth; new ResizeObserver(function () { if (wadah.clientWidth !== lama) { lama = wadah.clientWidth; grafik(); } }).observe(wadah); }
})();
