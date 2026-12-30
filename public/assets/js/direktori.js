(function () {
  'use strict';
  var D = window.INKINDO_DATA, U = window.INKINDO, aman = U.aman, angka = U.angka, PER = 12;
  var $ = function (id) { return document.getElementById(id); };
  var BIDANG = D.bidang.map(function (b) { return b.nama; });
  var jmlProject = U.hitung(D.project, function (p) { return p.konsultanId; });
  function tanpaAwalan(n) { return n.replace(/^(PT|CV)\.?\s+/i, ''); }
  function rapi(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  /* data-cari="nama" pada kolom pencarian: cocokkan nama perusahaan saja. Tanpa itu (halaman .ejs), nama dan spesialisasi. */
  var hanyaNama = $('q').dataset.cari === 'nama';
  D.konsultan.forEach(function (k) { k._cari = ' ' + rapi(hanyaNama ? k.nama : k.nama + ' ' + k.bidang.join(' ')); k._n = jmlProject[k.id] || 0; });

  /* Pilihan urutan dibaca dari <select>; yang pertama adalah bawaan. Nilai kosong ("Urutkan") = urutan data anggota */
  var pilihanUrut = [].map.call($('urut').options, function (o) { return o.value; });

  /* ---------- Keadaan <-> URL: q, kab, bidang (berulang), kualifikasi, status, urut, tampil, hal ---------- */
  var STATUS = { Aktif: 'Anggota aktif', Nonaktif: 'Tidak aktif' };
  var s;
  function baca() {
    var p = new URLSearchParams(location.search);
    function sah(v, daftar) { return daftar.find(function (x) { return x.toLowerCase() === (v || '').toLowerCase(); }) || ''; }
    s = {
      q: (p.get('q') || '').trim(), kab: sah(p.get('kab'), D.kabKota),
      bidang: BIDANG.filter(function (b) { return p.getAll('bidang').some(function (v) { return v.toLowerCase() === b.toLowerCase(); }); }),
      kualifikasi: sah(p.get('kualifikasi'), D.kualifikasi), status: sah(p.get('status'), Object.keys(STATUS)),
      urut: pilihanUrut.indexOf(p.get('urut')) >= 0 ? p.get('urut') : pilihanUrut[0], tampil: p.get('tampil') === 'daftar' ? 'daftar' : 'kartu',
      hal: Math.max(1, parseInt(p.get('hal'), 10) || 1)
    };
  }
  function alamat(hal) {
    var p = new URLSearchParams();
    if (s.q) p.set('q', s.q);
    if (s.kab) p.set('kab', s.kab);
    s.bidang.forEach(function (b) { p.append('bidang', b); });
    if (s.kualifikasi) p.set('kualifikasi', s.kualifikasi);
    if (s.status) p.set('status', s.status);
    if (s.urut !== pilihanUrut[0]) p.set('urut', s.urut);
    if (s.tampil !== 'kartu') p.set('tampil', s.tampil);
    if (hal > 1) p.set('hal', hal);
    return location.pathname + (p.toString() ? '?' + p : '');
  }
  function simpan(ganti) {
    try { history[ganti ? 'replaceState' : 'pushState'](null, '', alamat(s.hal)); } catch (e) { /* URL tidak bisa diubah: filter tetap jalan */ }
  }

  /* `lewati` = filter yang diabaikan, supaya angka per pilihan menunjukkan hasil jika pilihan itu dipakai */
  function saring(lewati) {
    var kata = rapi(s.q).split(' ').filter(Boolean);
    return D.konsultan.filter(function (k) {
      return kata.every(function (w) { return k._cari.indexOf(' ' + w) >= 0 || (w.length > 2 && k._cari.indexOf(w) >= 0); }) &&
        (lewati === 'kab' || !s.kab || k.kabKota === s.kab) &&
        (lewati === 'bidang' || !s.bidang.length || s.bidang.some(function (b) { return k.bidang.indexOf(b) >= 0; })) &&
        (lewati === 'kualifikasi' || !s.kualifikasi || k.kualifikasi === s.kualifikasi) &&
        (lewati === 'status' || !s.status || k.status === s.status);
    });
  }

  /* ---------- Gambar ---------- */
  function pilihan(tipe, nama, nilai, teks, n, dipilih) {
    return '<label class="pilihan' + (n ? '' : ' kosong') + '"><input class="form-check-input" type="' + tipe + '" name="' + nama + '" value="' + aman(nilai) + '"' + (dipilih ? ' checked' : '') + '>' +
      '<span>' + teks + '</span><span class="jml">' + angka(n) + '<span class="visually-hidden"> hasil</span></span></label>';
  }
  function gambarFilter() {
    var fokus = document.activeElement, kunci = fokus && fokus.form === $('formFilter') && fokus.type !== 'select-one' ? [fokus.name, fokus.value] : null;
    var hk = saring('kab'), nk = U.hitung(hk, function (k) { return k.kabKota; });
    $('fKab').innerHTML = '<option value="">Semua (' + angka(hk.length) + ')</option>' + D.kabKota.map(function (k) {
      return '<option value="' + aman(k) + '"' + (s.kab === k ? ' selected' : '') + '>' + aman(k) + ' (' + angka(nk[k] || 0) + ')</option>';
    }).join('');
    var nb = U.hitung(saring('bidang'), function (k) { return k.bidang; });
    $('fBidang').innerHTML = BIDANG.map(function (b) { return pilihan('checkbox', 'bidang', b, aman(b), nb[b] || 0, s.bidang.indexOf(b) >= 0); }).join('');
    var hq = saring('kualifikasi'), nq = U.hitung(hq, function (k) { return k.kualifikasi; });
    $('fKual').innerHTML = pilihan('radio', 'kualifikasi', '', 'Semua', hq.length, !s.kualifikasi) + D.kualifikasi.map(function (q) {
      return pilihan('radio', 'kualifikasi', q, q, nq[q] || 0, s.kualifikasi === q);
    }).join('');
    var hs = saring('status'), ns = U.hitung(hs, function (k) { return k.status; });
    $('fStatus').innerHTML = pilihan('radio', 'status', '', 'Semua', hs.length, !s.status) + Object.keys(STATUS).map(function (t) {
      return pilihan('radio', 'status', t, STATUS[t], ns[t] || 0, s.status === t);
    }).join('');
    if (kunci) $('formFilter').querySelectorAll('input').forEach(function (i) { if (i.name === kunci[0] && i.value === kunci[1]) i.focus({ preventScroll: true }); });
  }
  function gambarLabel() {
    var l = [];
    if (s.q) l.push(['q', '', 'Pencarian: ' + s.q]);
    if (s.kab) l.push(['kab', '', s.kab]);
    s.bidang.forEach(function (b) { l.push(['bidang', b, b]); });
    if (s.kualifikasi) l.push(['kualifikasi', '', 'Kualifikasi ' + s.kualifikasi]);
    if (s.status) l.push(['status', '', STATUS[s.status]]);
    $('labelAktif').innerHTML = l.length ? l.map(function (x) {
      return '<li><button type="button" data-hapus="' + x[0] + '" data-nilai="' + aman(x[1]) + '" aria-label="Hapus filter ' + aman(x[2]) + '">' + aman(x[2]) + ' <i class="bi bi-x-lg" aria-hidden="true"></i></button></li>';
    }).join('') + '<li><button type="button" class="reset" data-reset>Reset semua filter</button></li>' : '';
    var n = l.length - (s.q ? 1 : 0);
    $('jmlFilter').textContent = n ? ' (' + n + ')' : '';
  }
  function bidangKartu(k) {
    return '<ul class="kons-bidang" aria-label="Spesialisasi">' + k.bidang.map(function (b) { return '<li' + (s.bidang.indexOf(b) >= 0 ? ' class="cocok"' : '') + '>' + aman(b) + '</li>'; }).join('') + '</ul>';
  }
  function kontakKartu(k) {
    return '<div class="kons-bawah">' +
      '<a href="tel:' + k.telepon.replace(/\D/g, '') + '"><i class="bi bi-telephone" aria-hidden="true"></i> ' + aman(k.telepon) + '</a>' +
      '<a href="mailto:' + aman(k.email) + '"><i class="bi bi-envelope" aria-hidden="true"></i> ' + aman(k.email) + '</a></div>';
  }
  /* direktori.html: kualifikasi dan status berdampingan. direktori.ejs: lencana status dan jumlah project. */
  var kartuStatus = hanyaNama; /* hanya direktori.html; direktori.ejs memakai kartu lama */
  function logoKartu(k) {
    return '<img class="kons-logo" src="' + aman(U.logoAnggota(k)) + '" alt="" width="64" height="64" loading="lazy">';
  }
  /* Alamat di kartu: tanpa "Jawa Tengah" (semua anggota di provinsi ini), kabupaten/kota selalu disebut */
  function alamatKartu(k) {
    var a = (k.alamat || '').replace(/,\s*Jawa Tengah\s*$/i, '');
    if (a.indexOf(k.kabKota) < 0) a += (a ? ', ' : '') + k.kabKota;
    return a.replace(k.kabKota, k.kabKota.replace(/ /g, '\u00a0')); /* nama kota tidak terpisah baris */
  }
  function kartu(k) {
    var aktif = k.status === 'Aktif';
    if (kartuStatus) return '<li class="kons"><div class="kons-atas">' + logoKartu(k) + '<h3><a href="/direktori/detail/' + k.id + '">' + aman(k.nama) + '</a></h3>' +
      '<p class="kons-info"><i class="bi bi-geo-alt" aria-hidden="true"></i><span><span class="visually-hidden">Alamat: </span>' + aman(alamatKartu(k)) + '</span></p></div>' +
      bidangKartu(k) +
      '<div class="kons-angka"><p class="kons-kual"><span>Kualifikasi</span> <b>' + k.kualifikasi + '</b></p>' +
      '<p class="kons-anggota' + (aktif ? '' : ' non') + '"><i class="bi bi-' + (aktif ? 'check' : 'x') + '-circle-fill" aria-hidden="true"></i><span>Status</span> <b>' + (aktif ? 'Aktif' : 'Tidak aktif') + '</b></p></div>' +
      kontakKartu(k) + '</li>';
    return '<li class="kons"><div class="kons-atas"><div><h3><a href="/direktori/detail/' + k.id + '">' + aman(k.nama) + '</a></h3><p class="kons-lokasi">' + aman(k.kabKota) + '<br>Anggota sejak ' + k.anggotaSejak + '</p></div>' +
      '<p class="kons-status' + (aktif ? '' : ' non') + '"><i class="bi bi-' + (aktif ? 'check' : 'x') + '-circle-fill" aria-hidden="true"></i> ' + STATUS[aktif ? 'Aktif' : 'Nonaktif'] + '</p></div>' +
      bidangKartu(k) +
      '<div class="kons-angka"><p class="kons-kual"><span>Kualifikasi</span> <b>' + k.kualifikasi + '</b></p>' +
      '<p class="jml-project">' + (k._n ? '<a href="/portofolio?konsultan=' + k.id + '"><b>' + angka(k._n) + '</b> portofolio</a>' : 'Belum ada portofolio') + '</p></div>' +
      kontakKartu(k) + '</li>';
  }
  function gambarHalaman(jml) {
    if (jml < 2) { $('halaman').innerHTML = ''; return; }
    function butir(h, isi, label, mati) {
      return '<li class="page-item' + (h === s.hal && !label ? ' active' : '') + (mati ? ' disabled' : '') + '">' + (mati ? '<span class="page-link" aria-hidden="true">' + isi + '</span>' :
        '<a class="page-link" href="' + aman(alamat(h)) + '" data-hal="' + h + '" aria-label="' + (label || 'Halaman ' + h) + '"' + (h === s.hal && !label ? ' aria-current="page"' : '') + '>' + isi + '</a>') + '</li>';
    }
    var o = butir(s.hal - 1, '<i class="bi bi-chevron-left"></i>', 'Halaman sebelumnya', s.hal === 1), lalu = 0;
    for (var h = 1; h <= jml; h++) {
      if (h > 1 && h < jml && Math.abs(h - s.hal) > 1) continue;
      if (h - lalu > 1) o += '<li class="page-item disabled"><span class="page-link">…</span></li>';
      o += butir(h, angka(h)); lalu = h;
    }
    $('halaman').innerHTML = '<ul class="pagination">' + o + butir(s.hal + 1, '<i class="bi bi-chevron-right"></i>', 'Halaman berikutnya', s.hal === jml) + '</ul>';
  }
  function gambar() {
    var h = saring().sort(function (a, b) {
      var nama = tanpaAwalan(a.nama).localeCompare(tanpaAwalan(b.nama), 'id');
      if (!s.urut) return a.id - b.id;
      return s.urut === 'project' ? b._n - a._n || nama : nama;
    });
    var jml = Math.max(1, Math.ceil(h.length / PER));
    s.hal = Math.min(s.hal, jml);
    var dari = (s.hal - 1) * PER, ini = h.slice(dari, dari + PER);
    if ($('q').value.trim() !== s.q) $('q').value = s.q;
    $('urut').value = s.urut;
    $('tampilKartu').checked = s.tampil === 'kartu'; $('tampilDaftar').checked = s.tampil === 'daftar';
    $('jumlah').textContent = angka(h.length) + ' anggota';
    $('rentang').textContent = h.length > PER ? 'Menampilkan ' + angka(dari + 1) + '–' + angka(dari + ini.length) + ' dari ' + angka(h.length) : '';
    $('tombolHasil').textContent = h.length ? 'Tampilkan ' + angka(h.length) + ' anggota' : 'Tidak ada hasil';
    $('hasil').className = 'hasil ' + s.tampil;
    $('hasil').innerHTML = ini.map(kartu).join('');
    $('hasil').hidden = !h.length;
    $('kosong').hidden = !!h.length;
    gambarFilter(); gambarLabel(); gambarHalaman(jml);
  }
  function ubah(beda, ganti) {
    Object.assign(s, { hal: 1 }, beda);
    gambar(); simpan(ganti);
  }
  function reset() { ubah({ q: '', kab: '', bidang: [], kualifikasi: '', status: '' }); }

  /* ---------- Peristiwa ---------- */
  var tunggu;
  $('q').addEventListener('input', function () {
    clearTimeout(tunggu);
    tunggu = setTimeout(function () { ubah({ q: $('q').value.trim() }, true); }, 220);
  });
  $('formCari').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(tunggu); ubah({ q: $('q').value.trim() }); });
  $('formFilter').addEventListener('submit', function (e) { e.preventDefault(); });
  $('formFilter').addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'bidang') ubah({ bidang: BIDANG.filter(function (b) { return b === t.value ? t.checked : s.bidang.indexOf(b) >= 0; }) });
    else if (t.name === 'kab') ubah({ kab: t.value });
    else if (t.name === 'status') ubah({ status: t.value });
    else ubah({ kualifikasi: t.value });
  });
  $('urut').addEventListener('change', function () { ubah({ urut: this.value }); });
  document.querySelectorAll('[name=tampil]').forEach(function (r) { r.addEventListener('change', function () { ubah({ tampil: r.value, hal: s.hal }); }); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-hapus],[data-reset],[data-hal]');
    if (!t) return;
    if (t.dataset.hal) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      ubah({ hal: +t.dataset.hal });
      $('jumlah').focus({ preventScroll: true });
      $('atasHasil').scrollIntoView({ block: 'start' });
      return;
    }
    if ('reset' in t.dataset) reset();
    else if (t.dataset.hapus === 'bidang') ubah({ bidang: s.bidang.filter(function (b) { return b !== t.dataset.nilai; }) });
    else { var o = {}; o[t.dataset.hapus] = ''; ubah(o); }
    if (!t.closest('#panelFilter')) $('jumlah').focus({ preventScroll: true });
  });
  window.addEventListener('popstate', function () { clearTimeout(tunggu); baca(); gambar(); });

  baca(); gambar(); U.amati();
})();
