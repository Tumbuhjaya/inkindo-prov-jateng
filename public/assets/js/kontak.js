(function () {
  'use strict';
  var U = window.INKINDO, aman = U.aman, K = window.INKINDO_DATA.sekretariat, BATAS = 1000;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Saluran ---------- */
  function baris(ikon, nama, isi) { return '<li><i class="bi bi-' + ikon + '" aria-hidden="true"></i><div><span>' + nama + '</span>' + isi + '</div></li>'; }
  function luar(url, teks) { return '<a href="' + aman(url) + '" target="_blank" rel="noopener">' + aman(teks) + '</a>'; }
  function nomor(n) { return n.replace(/\D/g, '').replace(/^0/, '62'); }
  function akun(url) { return '@' + url.replace(/\/$/, '').split('/').pop(); }
  $('ktSaluran').innerHTML = baris('telephone', 'Telepon', '<a href="tel:+' + nomor(K.telepon) + '">' + aman(K.telepon) + '</a>') +
    baris('whatsapp', 'WhatsApp', luar('https://wa.me/' + nomor(K.whatsapp), K.whatsapp)) +
    (K.surel ? baris('envelope', 'Surel', '<a href="mailto:' + aman(K.surel) + '">' + aman(K.surel) + '</a>') : '') +
    baris('geo-alt', 'Alamat', '<b>' + K.alamat.map(aman).join('<br>') + '</b><div class="kt-arah">' + luar('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('INKINDO Jawa Tengah, ' + K.alamat.join(', ')), 'Buka di Google Maps') + '</div>') +
    baris('instagram', 'Instagram', luar(K.instagram, akun(K.instagram))) + baris('facebook', 'Facebook', luar(K.facebook, akun(K.facebook)));

  /* ---------- Jam pelayanan, selalu dihitung dalam WIB di mana pun pengunjung berada ---------- */
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  function jamPelayanan() {
    var w = new Date(Date.now() + 7 * 36e5), hari = w.getUTCDay(), tgl = w.toISOString().slice(0, 10), kini = w.toISOString().slice(11, 16).replace(':', '.');
    var libur = K.libur.find(function (l) { return tgl >= l.mulai && tgl <= l.selesai; }), j = K.jam[hari], teks, buka = false;
    if (libur) teks = 'Tutup sementara sampai ' + U.tanggal(libur.selesai) + '. ' + (libur.beritaId ? '<a href="/berita/detail/' + libur.beritaId + '">Baca pengumuman</a>' : '');
    else if (j && kini >= j[0] && kini < j[1]) { buka = true; teks = 'Buka sekarang, sampai pukul ' + j[1] + ' WIB'; }
    else if (j && kini < j[0]) teks = 'Sedang tutup. Buka hari ini pukul ' + j[0] + ' WIB';
    else {
      /* Cari hari buka berikutnya, lewati hari libur */
      for (var i = 1; i < 60; i++) {
        var d = new Date(w.getTime() + i * 864e5), t = d.toISOString().slice(0, 10), jd = K.jam[d.getUTCDay()];
        if (jd && !K.libur.some(function (l) { return t >= l.mulai && t <= l.selesai; })) { teks = 'Sedang tutup. Buka lagi ' + (i === 1 ? 'besok' : 'hari ' + HARI[d.getUTCDay()] + (i > 6 ? ', ' + U.tanggal(t) : '')) + ' pukul ' + jd[0] + ' WIB'; break; }
      }
    }
    $('ktStatus').innerHTML = teks || 'Sedang tutup';
    $('ktStatus').classList.toggle('buka', buka);
    $('ktJam').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (h) {
      return '<tr' + (h === hari ? ' class="kini"' : '') + '><th scope="row">' + HARI[h] + (h === hari ? ' (hari ini)' : '') + '</th><td>' + (K.jam[h] ? K.jam[h].join('\u2013') : 'Tutup') + '</td></tr>';
    }).join('');
  }
  jamPelayanan(); setInterval(jamPelayanan, 60000);

  /* ---------- Keperluan: sebagian bisa selesai tanpa mengirim pesan ---------- */
  var KEPERLUAN = [
    ['keanggotaan', 'Menjadi anggota', 'Lihat dulu <a href="/tentang_kami#bergabung">cara menjadi anggota</a>. Tulis pertanyaan yang belum terjawab di sana.'],
    ['konsultan', 'Mencari anggota', 'Anda bisa langsung mencari dan menghubungi anggota di <a href="/direktori">Direktori</a>.'],
    ['pelatihan', 'Pelatihan dan kegiatan', 'Jadwal terdekat ada di <a href="/berita#judulAgenda">agenda</a>. Sebutkan nama kegiatannya di pesan Anda.'],
    ['data', 'Perubahan data anggota', 'Sebutkan nama badan usaha, data yang berubah, dan isinya yang benar.'],
    ['lainnya', 'Hal lain', '']
  ];
  var awal = new URLSearchParams(location.search).get('keperluan');
  $('ktKeperluan').innerHTML = KEPERLUAN.map(function (k) {
    return '<input class="visually-hidden" type="radio" name="keperluan" id="kp-' + k[0] + '" value="' + k[0] + '" required' + (k[0] === awal ? ' checked' : '') + '><label for="kp-' + k[0] + '">' + k[1] + '</label>';
  }).join('');
  function petunjuk() {
    var p = document.querySelector('[name=keperluan]:checked'), k = p && KEPERLUAN.find(function (x) { return x[0] === p.value; });
    $('ktPetunjuk').hidden = !(k && k[2]); $('ktPetunjuk').innerHTML = k ? k[2] : '';
  }

  /* ---------- Pemeriksaan isi ---------- */
  function salah(id) {
    if (id === 'keperluan') return document.querySelector('[name=keperluan]:checked') ? '' : 'Pilih salah satu keperluan.';
    var v = $(id).value.trim();
    if (id === 'nama') return v ? '' : 'Tulis nama Anda.';
    if (id === 'surel') return !v ? 'Tulis alamat surel untuk menerima balasan.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Alamat surel belum lengkap. Contoh: nama@perusahaan.com';
    return v ? '' : 'Tulis pesan Anda.';
  }
  var WAJIB = ['keperluan', 'nama', 'surel', 'pesan'];
  function periksa(id) {
    var t = salah(id), k = $('salah' + id[0].toUpperCase() + id.slice(1));
    k.hidden = !t; k.textContent = t;
    if (id !== 'keperluan') { if (t) $(id).setAttribute('aria-invalid', 'true'); else $(id).removeAttribute('aria-invalid'); }
    return !t;
  }
  function sisa() { var n = BATAS - $('pesan').value.length; $('sisaPesan').textContent = n < 200 ? 'Sisa ' + U.angka(n) + ' karakter' : 'Paling banyak ' + U.angka(BATAS) + ' karakter'; }

  $('ktKeperluan').addEventListener('change', function () { petunjuk(); periksa('keperluan'); });
  ['nama', 'surel', 'pesan'].forEach(function (id) {
    /* Pesan salah baru muncul setelah kolom diisi lalu ditinggalkan, dan hilang begitu diperbaiki */
    $(id).addEventListener('blur', function () { if ($(id).value.trim()) periksa(id); });
    $(id).addEventListener('input', function () { if ($(id).getAttribute('aria-invalid')) periksa(id); });
  });
  $('pesan').addEventListener('input', sisa);

  function tampilkan(selesai) {
    $('ktAmplop').classList.toggle('selesai', selesai);
    $('ktForm').hidden = selesai; document.querySelector('.kt-depan').hidden = selesai; $('ktSelesai').hidden = !selesai;
  }
  $('ktForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var keliru = WAJIB.filter(function (id) { return !periksa(id); });
    if (keliru.length) { (keliru[0] === 'keperluan' ? $('kp-keanggotaan') : $(keliru[0])).focus(); return; }
    $('ktKabar').textContent = 'Pesan Anda belum terkirim karena formulir di prototipe ini belum terhubung ke sekretariat. Setelah website aktif, balasan akan masuk ke ' + $('surel').value.trim() + '.';
    tampilkan(true);
    $('ktAmplop').scrollIntoView({ block: 'center' }); $('judulSelesai').focus({ preventScroll: true });
  });
  $('ktLagi').addEventListener('click', function () {
    $('pesan').value = '';
    sisa(); tampilkan(false); $('pesan').focus();
  });

  petunjuk(); sisa();
})();
