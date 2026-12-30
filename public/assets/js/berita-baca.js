/* Halaman satu berita: berita-baca.html?id=3. Di Express, ganti dengan rute dan template sendiri. */
(function () {
  'use strict';
  var D = window.INKINDO_DATA, U = window.INKINDO, aman = U.aman;
  var $ = function (id) { return document.getElementById(id); };
  var id = new URLSearchParams(location.search).get('id');
  var semua = D.berita.slice().sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); });
  var b = semua.find(function (x) { return String(x.id) === id; });

  function blok(x) {
    if (Array.isArray(x)) return '<ul>' + x.map(function (t) { return '<li>' + aman(t) + '</li>'; }).join('') + '</ul>';
    return x.h ? '<h2>' + aman(x.h) + '</h2>' : '<p>' + aman(x) + '</p>';
  }
  function acara(a) {
    var w = U.waktuAgenda(a);
    return '<div class="baca-acara"><h2>Jadwal kegiatan</h2><dl><dt>Kegiatan</dt><dd>' + aman(a.judul) + '</dd><dt>Tanggal</dt><dd>' + w.teks + '</dd><dt>Waktu</dt><dd>' + w.jam + '</dd><dt>Tempat</dt><dd>' + aman(a.tempat) + '</dd></dl>' +
      '<button type="button" class="btn btn-primary" data-kalender="' + a.id + '">Simpan ke kalender</button></div>';
  }
  var kembali = '<a class="baca-kembali" href="/berita"><i class="bi bi-chevron-left" aria-hidden="true"></i> Semua berita</a>';

  if (b) {
    document.title = b.judul + ' | SIMPRO INKINDO Jawa Tengah';
    $('baca').innerHTML = '<div class="container-xl">' + kembali + U.metaBerita(b) + '<h1>' + aman(b.judul) + '</h1><p class="baca-ringkasan">' + aman(b.ringkasan) + '</p>' +
      (b.foto ? '<figure><img src="' + aman(b.foto) + '" alt=""><figcaption>Foto ilustrasi</figcaption></figure>' : '') +
      '<div class="baca-tata"><div class="baca-isi">' + b.isi.map(blok).join('') + '</div><div class="baca-samping">' +
      D.agenda.filter(function (a) { return a.beritaId === b.id; }).map(acara).join('') +
      '<div><button type="button" class="btn btn-outline-primary" id="salin"><i class="bi bi-link-45deg" aria-hidden="true"></i> <span>Salin tautan berita</span></button><p class="visually-hidden" id="salinInfo" role="status"></p></div></div></div></div>';
    U.pasangSalin($('salin'), $('salinInfo'));
  } else {
    document.title = 'Berita tidak ditemukan | SIMPRO INKINDO Jawa Tengah';
    $('baca').innerHTML = '<div class="container-xl">' + kembali + '<h1>Berita ini tidak ditemukan</h1><p class="baca-ringkasan">Alamatnya mungkin salah atau beritanya sudah dihapus. Berita terbaru ada di bawah.</p></div>';
  }

  /* Berita lain: sekategori lebih dulu, lalu yang terbaru */
  var lain = semua.filter(function (x) { return x !== b; });
  if (b) lain.sort(function (x, y) { return (y.kategori === b.kategori) - (x.kategori === b.kategori); });
  $('daftarLain').innerHTML = lain.slice(0, 3).map(function (x) { return '<li>' + U.metaBerita(x) + '<h3><a href="/berita/detail/' + x.id + '">' + aman(x.judul) + '</a></h3></li>'; }).join('');
})();
