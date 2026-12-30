/* Statistik iuran anggota. Alamat menyimpan tahun yang dipilih: iuran.html?tahun=2023 */
(function () {
  'use strict';
  var U = window.INKINDO, PATUH = window.INKINDO_KEPATUHAN, KONSULTAN = window.INKINDO_DATA.konsultan, KUAL = window.INKINDO_DATA.kualifikasi, KABKOTA = window.INKINDO_DATA.kabKota;
  var $ = function (id) { return document.getElementById(id); };
  var AWAL = PATUH.tahun[0], AKHIR = PATUH.tahun[PATUH.tahun.length - 1];
  function persen(a, b) { return (b ? a / b * 100 : 0).toFixed(1).replace('.', ',') + '%'; }
  function svg(nama, sifat, isi) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', nama);
    Object.keys(sifat || {}).forEach(function (k) { e.setAttribute(k, sifat[k]); });
    if (isi !== undefined) e.textContent = isi;
    return e;
  }
  function el(nama, isi) { var e = document.createElement(nama); if (isi !== undefined) e.textContent = isi; return e; }

  /* ---------- Tahun terpilih; 0 = semua tahun ---------- */
  var tahun = 0;
  function baca() { var t = +new URLSearchParams(location.search).get('tahun'); tahun = PATUH.tahun.indexOf(t) >= 0 ? t : 0; }
  [0].concat(PATUH.tahun).forEach(function (t) {
    var b = el('button', t || 'Semua tahun'); b.type = 'button'; b.dataset.tahun = t; $('iuTahun').append(b);
  });
  $('iuTahun').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || +b.dataset.tahun === tahun) return;
    tahun = +b.dataset.tahun; tampil();
    try { history.pushState(null, '', location.pathname + (tahun ? '?tahun=' + tahun : '')); } catch (x) { /* tetap jalan tanpa URL */ }
  });
  window.addEventListener('popstate', function () { baca(); tampil(); });

  function tampil() {
    $('iuTahun').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.tahun === tahun); });
    $('iuJudul').textContent = tahun ? 'Statistik tahun ' + tahun : 'Statistik tahun ' + AWAL + ' sampai ' + AKHIR;
    kepatuhan();
  }

  /* ---------- Kotak keterangan di dekat kursor ---------- */
  function info(wadah) {
    var k = el('div'); k.className = 'iu-info'; k.hidden = true; wadah.append(k);
    return {
      buka: function (isi, x, y) {
        k.replaceChildren.apply(k, isi); k.hidden = false;
        var L = wadah.clientWidth, l = k.offsetWidth;
        k.style.left = Math.max(0, Math.min(L - l, x + 14 + l > L ? x - 14 - l : x + 14)) + 'px'; k.style.top = Math.max(0, y) + 'px';
      },
      tutup: function () { k.hidden = true; }
    };
  }

  /* ---------- Kualifikasi: dihitung dari daftar anggota ---------- */
  function lingkaran() {
    var n = U.hitung(KONSULTAN, function (k) { return k.kualifikasi; }), total = KONSULTAN.length, w = $('iuLingkaran'), sudut = -Math.PI / 2;
    var s = svg('svg', { viewBox: '-105 -105 210 210', role: 'img', 'aria-label': 'Diagram lingkaran anggota menurut kualifikasi; angkanya ada di tabel sebelahnya' }), k = info(w);
    w.prepend(s); $('iuJumlah').textContent = 'Dari ' + U.angka(total) + ' anggota di direktori (masih data contoh).';
    KUAL.forEach(function (q, i) {
      var j = n[q] || 0, a = sudut, b = a + j / total * 2 * Math.PI, t = (a + b) / 2, warna = 'var(--kual-' + (i + 1) + ')', p; sudut = b;
      var baris = el('tr'), h = el('th'), kotak = el('i'); h.scope = 'row'; kotak.style.setProperty('--w', warna); h.append(kotak, q);
      baris.append(h, el('td', persen(j, total)), el('td', U.angka(j) + ' anggota')); $('iuKunci').append(baris);
      if (!j) return;
      p = svg('path', { style: 'fill:' + warna, d: j === total ? 'M0-100A100 100 0 1 1-.01-100Z' : 'M0 0L' + 100 * Math.cos(a) + ' ' + 100 * Math.sin(a) + 'A100 100 0 ' + (b - a > Math.PI ? 1 : 0) + ' 1 ' + 100 * Math.cos(b) + ' ' + 100 * Math.sin(b) + 'Z' });
      s.append(p);
      if (j / total >= .08) s.append(svg('text', { x: 66 * Math.cos(t), y: 66 * Math.sin(t), fill: i === 2 ? '#fff' : '#020f2b', 'font-size': 14 }, Math.round(j / total * 100) + '%'));
      function nyala(ya) { baris.classList.toggle('sorot', ya); p.classList.toggle('sorot', ya); }
      p.addEventListener('pointermove', function (e) {
        var r = w.getBoundingClientRect(); nyala(true);
        k.buka([el('b', persen(j, total)), el('p', q + ', ' + U.angka(j) + ' anggota')], e.clientX - r.left, e.clientY - r.top - 20);
      });
      p.addEventListener('pointerleave', function () { nyala(false); k.tutup(); });
      baris.addEventListener('pointerenter', function () { nyala(true); }); baris.addEventListener('pointerleave', function () { nyala(false); });
    });
  }

  /* ---------- Kepatuhan tiap anggota, dikelompokkan per kabupaten/kota ---------- */
  var STATUS = { lunas: ['check-circle-fill', 'Lunas'], sebagian: ['circle-half', 'Sebagian'], belum: ['x-circle-fill', 'Belum bayar'] };
  var wilayah = '', nilai = {};
  function bulat(n) { return n === null ? '–' : Math.round(n) + '%'; }
  function rata(d) { d = d.filter(function (x) { return typeof x === 'number'; }); return d.length ? d.reduce(function (a, b) { return a + b; }, 0) / d.length : null; }
  /* Rata-rata seorang anggota pada tahun terpilih, atau pada semua tahun; null = belum menjadi anggota */
  function patuh(k, t) { var d = PATUH.anggota[k.id] || []; return rata(t ? [d[PATUH.tahun.indexOf(t)]] : d); }
  function status(n) { return n >= 100 ? 'lunas' : n > 0 ? 'sebagian' : 'belum'; }
  /* Satu tahun: statusnya. Semua tahun: berapa tahun yang lunas, supaya 96% dan 11% tidak sama-sama "Sebagian" */
  function keterangan(k, s) {
    if (tahun) return STATUS[s][1];
    var d = PATUH.anggota[k.id].filter(function (x) { return typeof x === 'number'; });
    return 'Lunas ' + d.filter(function (x) { return x >= 100; }).length + ' dari ' + d.length + ' tahun';
  }
  function tanda(s) { var i = el('i'); i.className = 'bi bi-' + STATUS[s][0] + ' iu-' + s; i.setAttribute('aria-hidden', 'true'); return i; }
  function bilah(n) { var b = el('span'); b.className = 'iu-bilah'; b.style.setProperty('--n', n + '%'); return b; }
  function batang(n) { var b = bilah(n); b.className = 'iu-batang'; return b; }
  function tautan(k) { var a = el('a', k.nama); a.href = '/direktori/detail/' + k.id; return a; }

  function siapKepatuhan() {
    var w = $('iuUrut'), ket = info(w), daftar = $('iuWilayah');
    daftar.addEventListener('pointermove', function (e) {
      var b = e.target.closest('button'), r = w.getBoundingClientRect(), v = b && nilai[b.dataset.nama]; if (!v) return ket.tutup();
      ket.buka([el('b', b.dataset.nama), el('p', 'Kepatuhan ' + bulat(v.rata)), el('p', U.angka(v.isi.length) + ' anggota')], e.clientX - r.left, e.clientY - r.top + 16);
    });
    daftar.addEventListener('pointerleave', function () { ket.tutup(); });
    $('iuWilayah').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      pilihWilayah(b.dataset.nama);
      var r = $('iuAnggota').getBoundingClientRect();
      if (r.top < 0 || r.top > innerHeight * .7) $('iuAnggota').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    var kepala = ['Anggota', 'Kabupaten/kota'].concat(PATUH.tahun, 'Rata-rata');
    kepala.forEach(function (x) { var h = el('th', x); h.scope = 'col'; if (+x) h.dataset.tahun = x; $('iuKepala').append(h); });
    KONSULTAN.slice().sort(function (a, b) { return a.kabKota.localeCompare(b.kabKota, 'id') || a.nama.localeCompare(b.nama, 'id'); }).forEach(function (k) {
      var b = el('tr'), h = el('th'); h.scope = 'row'; h.append(tautan(k)); b.append(h, el('td', k.kabKota));
      PATUH.tahun.forEach(function (t) { var d = el('td', bulat(patuh(k, t))); d.dataset.tahun = t; b.append(d); });
      b.append(el('td', bulat(patuh(k, 0)))); $('iuSemua').append(b);
    });
  }

  function kepatuhan() {
    var isi = KONSULTAN.map(function (k) { return { k: k, n: patuh(k, tahun) }; }).filter(function (x) { return x.n !== null; });
    var n = U.hitung(isi, function (x) { return status(x.n); }); nilai = {};
    isi.forEach(function (x) { (nilai[x.k.kabKota] = nilai[x.k.kabKota] || { isi: [] }).isi.push(x); });
    Object.keys(nilai).forEach(function (w) { nilai[w].rata = rata(nilai[w].isi.map(function (x) { return x.n; })); });
    var urut = Object.keys(nilai).sort(function (a, b) { return Math.round(nilai[b].rata) - Math.round(nilai[a].rata) || a.localeCompare(b, 'id'); });
    if (!nilai[wilayah]) wilayah = urut.slice().sort(function (a, b) { return nilai[b].isi.length - nilai[a].isi.length; })[0] || '';

    var semua = rata(isi.map(function (x) { return x.n; })), sisa = KABKOTA.length - urut.length;
    $('iuWilayah').style.setProperty('--rata', semua + '%');
    $('iuRata').textContent = 'Rata-rata semua anggota ' + bulat(semua);
    $('iuKosong').textContent = sisa ? U.angka(sisa) + ' kabupaten/kota lain belum punya anggota, jadi tidak ada di grafik.' : '';
    var kotak = [['Rata-rata kepatuhan', bulat(semua), null]].concat(Object.keys(STATUS).map(function (s) { return [STATUS[s][1] + (tahun || s === 'sebagian' ? '' : s === 'lunas' ? ' semua tahun' : ' sama sekali'), U.angka(n[s] || 0) + ' anggota', s]; }));
    $('iuRingkas').replaceChildren.apply($('iuRingkas'), kotak.map(function (x) { var d = el('div'), t = el('dt'); if (x[2]) t.append(tanda(x[2])); t.append(x[0]); d.append(t, el('dd', x[1])); return d; }));
    $('iuWilayah').replaceChildren.apply($('iuWilayah'), urut.map(function (w) {
      var l = el('li'), b = el('button'), v = nilai[w]; b.type = 'button'; b.dataset.nama = w;
      b.append(el('span', w), batang(v.rata), el('b', bulat(v.rata))); l.append(b); return l;
    }));
    document.querySelectorAll('.iu-semua [data-tahun]').forEach(function (d) { d.classList.toggle('pilih', +d.dataset.tahun === tahun); });
    pilihWilayah(wilayah);
  }

  function pilihWilayah(w) {
    wilayah = w; var v = nilai[w]; if (!v) return;
    $('iuWilayah').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.nama === w); });
    $('iuNamaWilayah').textContent = 'Anggota di ' + w;
    $('iuKetWilayah').textContent = 'Kepatuhan ' + bulat(v.rata) + ' dari ' + U.angka(v.isi.length) + ' anggota, ' + (tahun ? 'tahun ' + tahun : 'tahun ' + AWAL + ' sampai ' + AKHIR);
    $('iuDaftar').replaceChildren.apply($('iuDaftar'), v.isi.slice().sort(function (a, b) { return b.n - a.n || a.k.nama.localeCompare(b.k.nama, 'id'); }).map(function (x) {
      var l = el('li'), s = el('span'), t = status(x.n); s.className = 'iu-status'; s.append(tanda(t), keterangan(x.k, t));
      l.append(tautan(x.k), s, bilah(x.n), el('b', bulat(x.n))); return l;
    }));
  }

  /* ---------- Spesialisasi: satu anggota dihitung di tiap spesialisasinya ---------- */
  function spesialisasi() {
    var d = window.INKINDO_DATA.bidang.map(function (b) { return [b.nama, KONSULTAN.filter(function (k) { return k.bidang.indexOf(b.nama) >= 0; }).length]; });
    d.sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0], 'id'); });
    $('iuKetSpes').textContent = 'Dari ' + U.angka(KONSULTAN.length) + ' anggota di direktori (masih data contoh). Satu anggota bisa punya lebih dari satu spesialisasi. Pilih batang untuk melihat anggotanya di direktori.';
    d.forEach(function (x) {
      var l = el('li'), a = el('a'), b = el('span'), n = el('b', U.angka(x[1])); a.href = '/direktori?' + new URLSearchParams([['bidang', x[0]]]);
      b.className = 'iu-isi'; b.style.setProperty('--n', x[1] / (d[0][1] || 1)); n.append(el('small', ' anggota')); b.append(n);
      a.append(el('span', x[0]), b); l.append(a); $('iuSpes').append(l);
    });
  }

  siapKepatuhan(); baca(); tampil(); spesialisasi(); lingkaran(); U.amati();
})();
