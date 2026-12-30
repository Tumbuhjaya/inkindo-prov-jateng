(function () {
  'use strict';
  var D = window.INKINDO_DATA, U = window.INKINDO, aman = U.aman, form = document.getElementById('dfForm');
  var $ = function (id) { return document.getElementById(id); };
  var KUNCI = 'simpro-daftar', MAKS = 5 * 1024 * 1024, BERKAS = ['akta', 'nib', 'sbu', 'ahli'], WAJIB_BERKAS = ['akta', 'nib'];

  /* ---------- Pilihan dari data ---------- */
  $('kab').insertAdjacentHTML('beforeend', D.kabKota.map(function (k) { return '<option>' + aman(k) + '</option>'; }).join(''));
  $('dfBidang').innerHTML = D.bidang.map(function (b, i) {
    return '<label for="bd' + i + '"><input class="form-check-input" type="checkbox" name="bidang" id="bd' + i + '" value="' + aman(b.nama) + '"><span><b>' + aman(b.nama) + '</b> ' + aman(b.cakupan) + '</span></label>';
  }).join('');
  $('dfKual').innerHTML = D.kualifikasi.map(function (q) {
    return '<input class="visually-hidden" type="radio" name="kualifikasi" id="kual-' + q + '" value="' + q + '"><label for="kual-' + q + '">' + q + '</label>';
  }).join('');

  /* ---------- Isi formulir ---------- */
  function teks(n) { return form.elements[n].value.trim(); }
  function pilihan(n) { return [].filter.call(form.querySelectorAll('[name="' + n + '"]'), function (e) { return e.checked; }).map(function (e) { return e.value; }); }
  function angkaSaja(n) { return teks(n).replace(/[\s().-]/g, ''); }
  /* "PT Reka Griya" dan "PT. Reka Griya" sama-sama menjadi "Reka Griya"; bentuknya dipilih terpisah */
  function namaUsaha() {
    var b = pilihan('bentuk')[0], n = teks('nama').replace(/^(pt|cv)\.?\s+/i, '');
    return n && (b && b !== 'Lainnya' ? b + ' ' : '') + n;
  }
  function teleponKosong(n) { return !teks(n) || /^\+?\d{7,15}$/.test(angkaSaja(n)) ? '' : 'Nomornya belum lengkap. Contoh: (024) 1234567'; }
  function periksaBerkas(n) {
    var f = $(n).files[0];
    if (!f) return WAJIB_BERKAS.indexOf(n) >= 0 ? 'Pilih berkasnya.' : '';
    if (!/\.(pdf|jpe?g|png)$/i.test(f.name)) return 'Berkas ini bukan PDF, JPG, atau PNG. Pilih berkas lain.';
    return f.size > MAKS ? 'Berkas ini lebih besar dari 5 MB. Perkecil dulu, lalu pilih lagi.' : '';
  }
  var ATURAN = [
    {
      bentuk: function () { return pilihan('bentuk').length ? '' : 'Pilih bentuk usaha.'; },
      nama: function () { return namaUsaha() ? '' : 'Tulis nama badan usaha.'; },
      kab: function () { return teks('kab') ? '' : 'Pilih kabupaten/kota kantor Anda.'; },
      alamat: function () { return teks('alamat') ? '' : 'Tulis alamat kantor.'; }
    }, {
      bidang: function () { return pilihan('bidang').length ? '' : 'Pilih paling sedikit satu spesialisasi.'; },
      kualifikasi: function () { return pilihan('kualifikasi').length ? '' : 'Pilih kualifikasi.'; }
    }, {
      direktur: function () { return teks('direktur') ? '' : 'Tulis nama direktur atau penanggung jawab.'; },
      email: function () { var v = teks('email'); return !v ? 'Tulis alamat email.' : U.SUREL.test(v) ? '' : 'Alamat email belum lengkap. Contoh: nama@perusahaan.com'; },
      whatsapp: function () { return !teks('whatsapp') ? 'Tulis nomor WhatsApp.' : /^(\+?62|0)8\d{7,11}$/.test(angkaSaja('whatsapp')) ? '' : 'Nomor WhatsApp belum benar. Contoh: 0812-3456-7890'; },
      telepon: function () { return teleponKosong('telepon'); },
      fax: function () { return teleponKosong('fax'); }
    }, {
      setuju: function () { return $('setuju').checked ? '' : 'Beri tanda centang untuk melanjutkan.'; }
    }
  ];
  BERKAS.slice().reverse().forEach(function (n) { var x = {}; x[n] = function () { return periksaBerkas(n); }; ATURAN[3] = Object.assign(x, ATURAN[3]); });
  /* Nama isian pertama yang keliru pada satu langkah, atau undefined */
  function keliru(l) { return Object.keys(ATURAN[l - 1]).filter(function (n) { return !U.kabarSalah(form, n, ATURAN[l - 1][n]()); })[0]; }
  function sah(l) { return Object.keys(ATURAN[l - 1]).every(function (n) { return !ATURAN[l - 1][n](); }); }

  /* ---------- Pratinjau: susunannya sama dengan kartu di Direktori ---------- */
  function gambarKartu() {
    var n = namaUsaha(), b = pilihan('bidang'), q = pilihan('kualifikasi')[0], kab = teks('kab');
    function kosong(t) { return '<span class="belum">' + t + '</span>'; }
    $('dfKartu').innerHTML = '<div class="kons"><div class="kons-atas"><div><h3>' + (n ? aman(n) : kosong('Nama badan usaha')) + '</h3><p class="kons-lokasi">' + (kab ? aman(kab) : kosong('Kabupaten/kota')) + '</p></div>' +
      '<p class="kons-status tunggu"><i class="bi bi-hourglass-split" aria-hidden="true"></i> Menunggu diperiksa</p></div>' +
      '<ul class="kons-bidang">' + (b.length ? b.map(function (x) { return '<li>' + aman(x) + '</li>'; }).join('') : '<li class="belum">Spesialisasi</li>') + '</ul>' +
      '<div class="kons-angka"><p class="kons-kual"><span>Kualifikasi</span> <b>' + (q || '\u2013') + '</b></p><p class="jml-project">Belum ada portofolio</p></div>' +
      '<div class="kons-bawah"><span><i class="bi bi-telephone" aria-hidden="true"></i> ' + (aman(teks('telepon') || teks('whatsapp')) || kosong('Telepon')) + '</span><span><i class="bi bi-envelope" aria-hidden="true"></i> ' + (aman(teks('email')) || kosong('Email')) + '</span></div></div>';
  }

  /* ---------- Langkah; tombol kembali di browser mundur satu langkah ---------- */
  var kini = 1, TOTAL = 4;
  function tampil(l, pindah) {
    kini = l;
    form.querySelectorAll('[data-langkah]').forEach(function (e) { e.hidden = +e.dataset.langkah !== l; });
    $('dfLangkah').querySelectorAll('button').forEach(function (e) {
      var ke = +e.dataset.ke, lewat = ke < l;
      e.disabled = ke !== l && !bolehKe(ke);
      e.classList.toggle('selesai', lewat);
      if (ke === l) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current');
    });
    $('dfMundur').hidden = l === 1; $('dfMaju').textContent = l === TOTAL ? 'Kirim pendaftaran' : 'Lanjut';
    form.hidden = false; $('dfSelesai').hidden = true;
    if (pindah) { $('dfJudul' + l).focus({ preventScroll: true }); $('dfLangkah').scrollIntoView({ block: 'start' }); }
  }
  function bolehKe(l) { for (var i = 1; i < l; i++) if (!sah(i)) return false; return true; }
  function ke(l) { tampil(l, true); try { history.pushState({ langkah: l }, ''); } catch (e) { /* tetap jalan */ } }
  window.addEventListener('popstate', function (e) { var l = e.state && e.state.langkah || 1; while (!bolehKe(l)) l--; tampil(l, true); });
  $('dfLangkah').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && (+b.dataset.ke !== kini || form.hidden)) ke(+b.dataset.ke); });
  $('dfMundur').addEventListener('click', function () { ke(kini - 1); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var x = keliru(kini);
    if (x) { form.querySelector('[name="' + x + '"]').focus(); return; }
    if (kini < TOTAL) { ke(kini + 1); return; }
    $('dfKabar').textContent = 'Pendaftaran ' + namaUsaha() + ' belum terkirim karena formulir di prototipe ini belum terhubung ke sekretariat. Dokumen yang Anda pilih juga tidak diunggah.';
    form.hidden = true; $('dfSelesai').hidden = false; hapusDraf();
    $('dfJudulSelesai').focus({ preventScroll: true }); $('dfLangkah').scrollIntoView({ block: 'start' });
  });
  $('dfUbah').addEventListener('click', function () { ke(1); });
  $('dfWa').href = 'https://wa.me/' + D.sekretariat.whatsapp.replace(/\D/g, '').replace(/^0/, '62');

  /* ---------- Berkas ---------- */
  function gambarBerkas(n) {
    var f = $(n).files[0], p = $('nama-' + n);
    p.textContent = f ? f.name + ' (' + (f.size < 1e5 ? U.angka(Math.max(1, Math.round(f.size / 1024))) + ' KB' : (f.size / 1048576).toFixed(1).replace('.', ',') + ' MB') + ')' : p.dataset.asal;
    form.querySelector('[data-berkas="' + n + '"]').classList.toggle('terisi', !!f && !periksaBerkas(n));
    form.querySelector('label.btn[for="' + n + '"]').textContent = f ? 'Ganti' : 'Pilih berkas';
    form.querySelector('[data-lepas-berkas="' + n + '"]').hidden = !f;
  }
  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lepas-berkas]'); if (!b) return;
    var n = b.dataset.lepasBerkas; $(n).value = ''; gambarBerkas(n); U.kabarSalah(form, n, ''); $(n).focus();
  });

  /* ---------- Draf: isian teks bertahan bila halaman dimuat ulang, hilang saat tab ditutup ---------- */
  var TEKS = ['nama', 'kab', 'alamat', 'sertifikat', 'direktur', 'email', 'whatsapp', 'telepon', 'fax'];
  function simpanDraf() {
    var d = {}; TEKS.forEach(function (n) { d[n] = form.elements[n].value; });
    ['bentuk', 'bidang', 'kualifikasi'].forEach(function (n) { d[n] = pilihan(n); });
    try { sessionStorage.setItem(KUNCI, JSON.stringify(d)); } catch (e) { /* tanpa draf */ }
  }
  function hapusDraf() { try { sessionStorage.removeItem(KUNCI); } catch (e) { /* tanpa draf */ } }
  function bacaDraf() {
    var d; try { d = JSON.parse(sessionStorage.getItem(KUNCI)); } catch (e) { /* tanpa draf */ }
    if (!d) return;
    TEKS.forEach(function (n) { form.elements[n].value = d[n] || ''; });
    ['bentuk', 'bidang', 'kualifikasi'].forEach(function (n) { form.querySelectorAll('[name="' + n + '"]').forEach(function (e) { e.checked = (d[n] || []).indexOf(e.value) >= 0; }); });
  }

  function berubah(e) {
    var n = e.target.name;
    if (BERKAS.indexOf(n) >= 0) { gambarBerkas(n); if ($(n).files[0]) U.kabarSalah(form, n, periksaBerkas(n)); return; }
    if (e.target.getAttribute('aria-invalid') && ATURAN[kini - 1][n]) U.kabarSalah(form, n, ATURAN[kini - 1][n]());
    gambarKartu(); simpanDraf();
    $('dfLangkah').querySelectorAll('button').forEach(function (b) { b.disabled = +b.dataset.ke !== kini && !bolehKe(+b.dataset.ke); });
  }
  form.addEventListener('input', berubah);
  form.addEventListener('change', function (e) { if (e.target.type === 'file') berubah(e); });

  bacaDraf(); gambarKartu(); BERKAS.forEach(gambarBerkas);
  var awal = history.state && history.state.langkah || 1; while (!bolehKe(awal)) awal--;
  tampil(awal, false);
})();
