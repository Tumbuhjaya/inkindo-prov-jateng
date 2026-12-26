(function () {
  'use strict';
  var D = window.INKINDO_DATA, U = window.INKINDO, aman = U.aman, angka = U.angka, SEKALI = 8;
  var $ = function (id) { return document.getElementById(id); };
  function rapi(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function alamatBaca(id) { return '/berita/detail/' + id; }
  var semua = D.berita.slice().sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); });
  semua.forEach(function (b) { b._cari = ' ' + rapi(b.judul.replace(/^Contoh: /, '') + ' ' + b.kategori + ' ' + b.ringkasan); });
  var KATEGORI = Object.keys(U.hitung(semua, function (b) { return b.kategori; })).sort();

  /* ---------- Keadaan <-> URL: q, kategori ---------- */
  var s, batas = SEKALI;
  function baca() {
    var p = new URLSearchParams(location.search), k = (p.get('kategori') || '').toLowerCase();
    s = { q: (p.get('q') || '').trim(), kategori: KATEGORI.find(function (x) { return x.toLowerCase() === k; }) || '' };
  }
  function simpan(ganti) {
    var p = new URLSearchParams();
    if (s.q) p.set('q', s.q);
    if (s.kategori) p.set('kategori', s.kategori);
    try { history[ganti ? 'replaceState' : 'pushState'](null, '', location.pathname + (p.toString() ? '?' + p : '')); } catch (e) { /* tetap jalan tanpa URL */ }
  }
  function saring(lewatiKategori) {
    var kata = rapi(s.q).split(' ').filter(Boolean);
    return semua.filter(function (b) {
      return kata.every(function (w) { return b._cari.indexOf(' ' + w) >= 0 || (w.length > 2 && b._cari.indexOf(w) >= 0); }) && (lewatiKategori || !s.kategori || b.kategori === s.kategori);
    });
  }

  /* ---------- Berita terbaru ---------- */
  var u = semua[0];
  $('brUtama').innerHTML = (u.foto ? '<div class="br-utama-foto" data-u="sapu"><img src="' + aman(u.foto) + '" alt=""></div>' : '') +
    '<div class="container-xl br-utama-teks"><div data-u>' + U.metaBerita(u) + '<h2>' + aman(u.judul) + '</h2><p>' + aman(u.ringkasan) + '</p><a class="btn btn-light" href="' + alamatBaca(u.id) + '" aria-label="Baca berita: ' + aman(u.judul) + '">Baca berita</a></div></div>';

  /* ---------- Daftar ---------- */
  /* animasiDari: baris mulai nomor itu muncul bertahap saat digulir; kosong = tanpa animasi (menyaring, tombol kembali) */
  function gambar(animasiDari) {
    var polos = !s.q && !s.kategori, h = saring(), isi = polos ? h.slice(1) : h, n = U.hitung(saring(true), function (b) { return b.kategori; });
    var fokus = document.activeElement && document.activeElement.dataset.kategori;
    if ($('q').value.trim() !== s.q) $('q').value = s.q;
    $('brKategori').innerHTML = [''].concat(KATEGORI).map(function (k) {
      return '<button type="button" data-kategori="' + aman(k) + '" aria-pressed="' + (s.kategori === k) + '">' + (k || 'Semua') + ' <span>' + angka(k ? n[k] || 0 : saring(true).length) + '<span class="visually-hidden"> berita</span></span></button>';
    }).join('');
    if (fokus !== undefined) $('brKategori').querySelectorAll('button').forEach(function (b) { if (b.dataset.kategori === fokus) b.focus({ preventScroll: true }); });
    $('jumlah').textContent = polos ? 'Berita sebelumnya' : angka(h.length) + ' berita ditemukan';
    $('brReset').hidden = polos;
    /* Berita terbaru sudah tampil besar di atas, jadi tidak diulang kecuali sedang menyaring */
    $('brDaftar').innerHTML = isi.slice(0, batas).map(function (b, i) {
      return '<li' + (b.foto ? ' class="berfoto"' : '') + (i >= animasiDari ? ' data-u="berita"' : '') + '><div>' + U.metaBerita(b) + '<h3><a href="' + alamatBaca(b.id) + '" data-id="' + b.id + '">' + aman(b.judul) + '</a></h3><p>' + aman(b.ringkasan) + '</p></div>' +
        (b.foto ? '<div class="br-foto"><img src="' + aman(b.foto) + '" alt="" loading="lazy" width="200" height="133"></div>' : '') + '</li>';
    }).join('');
    $('kosong').hidden = !!h.length;
    $('brLagi').hidden = isi.length <= batas;
    $('brLagi').textContent = 'Tampilkan ' + angka(Math.min(SEKALI, isi.length - batas)) + ' berita lagi';
    return isi;
  }
  function ubah(beda, ganti) { Object.assign(s, beda); batas = SEKALI; gambar(); simpan(ganti); }

  /* ---------- Agenda: hanya yang belum lewat ---------- */
  var kini = new Date(), hariIni = [kini.getFullYear(), ('0' + (kini.getMonth() + 1)).slice(-2), ('0' + kini.getDate()).slice(-2)].join('-');
  var agenda = D.agenda.filter(function (a) { return a.selesai >= hariIni; }).sort(function (a, b) { return a.mulai.localeCompare(b.mulai); }).slice(0, 4);
  $('brAgenda').innerHTML = agenda.length ? agenda.map(function (a) {
    var w = U.waktuAgenda(a);
    return '<li data-u><div class="br-tgl" aria-hidden="true"><b>' + w.hari + '</b><span>' + w.bulan + '</span></div><div><h3>' + (a.beritaId ? '<a href="' + alamatBaca(a.beritaId) + '">' + aman(a.judul) + '</a>' : aman(a.judul)) + '</h3>' +
      '<p>' + w.teks + '</p><p>' + w.jam + '</p><p>' + aman(a.tempat) + '</p><button type="button" class="btn btn-link" data-kalender="' + a.id + '" aria-label="Simpan ke kalender: ' + aman(a.judul) + '">Simpan ke kalender</button></div></li>';
  }).join('') : '<li class="d-block"><p>Belum ada agenda baru. Kegiatan yang sudah lewat bisa dibaca di daftar berita.</p></li>';

  /* ---------- Kejadian ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('#brKategori button, [data-reset]'); if (!t) return;
    if ('reset' in t.dataset) { ubah({ q: '', kategori: '' }); $('jumlah').focus({ preventScroll: true }); } else if (t.dataset.kategori !== s.kategori) ubah({ kategori: t.dataset.kategori });
  });
  var tunggu;
  $('q').addEventListener('input', function () { clearTimeout(tunggu); tunggu = setTimeout(function () { ubah({ q: $('q').value.trim() }, true); }, 220); });
  $('brForm').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(tunggu); ubah({ q: $('q').value.trim() }, true); });
  $('brLagi').addEventListener('click', function () {
    var awal = batas; batas += SEKALI;
    var a = $('brDaftar').querySelector('[data-id="' + gambar(awal)[awal].id + '"]'); if (a) a.focus({ preventScroll: true });
    U.amati();
  });
  window.addEventListener('popstate', function () { baca(); batas = SEKALI; gambar(); });

  baca(); gambar(0); U.amati();
})();
