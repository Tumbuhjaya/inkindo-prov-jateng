(function () {
  'use strict';
  var D = window.INKINDO_DATA, U = window.INKINDO, aman = U.aman, angka = U.angka;
  /* Semua tahun: PER_TAHUN project tiap tahun, SEKALI_TAHUN tahun dulu. Satu tahun: SEKALI project dulu. */
  var SEKALI = 18, PER_TAHUN = 6, SEKALI_TAHUN = 5;
  var $ = function (id) { return document.getElementById(id); };
  var BIDANG = D.bidang.map(function (b) { return b.nama; }), konsultan = {}, project = {};
  function rapi(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  D.konsultan.forEach(function (k) { konsultan[k.id] = k; });
  var semua = D.project.slice().sort(function (a, b) { return b.tahun - a.tahun || a.id - b.id; });
  semua.forEach(function (p) { project[p.id] = p; p._cari = ' ' + rapi(p.judul + ' ' + p.bidang + ' ' + konsultan[p.konsultanId].nama); });
  var TAHUN = Object.keys(U.hitung(semua, function (p) { return p.tahun; })).sort().reverse();

  /* ---------- Keadaan <-> URL: q, bidang (berulang), kab, tahun, konsultan (id), project (id, detail terbuka) ---------- */
  var s, batas = SEKALI, batasTahun = SEKALI_TAHUN;
  function baca() {
    var p = new URLSearchParams(location.search);
    function sah(v, daftar) { return daftar.find(function (x) { return x.toLowerCase() === (v || '').toLowerCase(); }) || ''; }
    s = {
      q: (p.get('q') || '').trim(), kab: sah(p.get('kab'), D.kabKota), tahun: sah(p.get('tahun'), TAHUN),
      bidang: BIDANG.filter(function (b) { return p.getAll('bidang').some(function (v) { return v.toLowerCase() === b.toLowerCase(); }); }),
      konsultan: konsultan[p.get('konsultan')] ? p.get('konsultan') : '', project: project[p.get('project')] ? p.get('project') : ''
    };
  }
  function alamat(ganti) {
    var x = Object.assign({}, s, ganti), p = new URLSearchParams();
    if (x.q) p.set('q', x.q);
    x.bidang.forEach(function (b) { p.append('bidang', b); });
    ['kab', 'tahun', 'konsultan', 'project'].forEach(function (k) { if (x[k]) p.set(k, x[k]); });
    return location.pathname + (p.toString() ? '?' + p : '');
  }
  function simpan(ganti) { try { history[ganti ? 'replaceState' : 'pushState']({ batas: batas, batasTahun: batasTahun }, '', alamat()); } catch (e) { /* tetap jalan tanpa URL */ } }

  function saring(lewati) {
    var kata = rapi(s.q).split(' ').filter(Boolean);
    return semua.filter(function (p) {
      return kata.every(function (w) { return p._cari.indexOf(' ' + w) >= 0 || (w.length > 2 && p._cari.indexOf(w) >= 0); }) &&
        (lewati === 'bidang' || !s.bidang.length || s.bidang.indexOf(p.bidang) >= 0) &&
        (lewati === 'kab' || !s.kab || p.kabKota === s.kab) &&
        (lewati === 'tahun' || !s.tahun || String(p.tahun) === s.tahun) &&
        (!s.konsultan || String(p.konsultanId) === s.konsultan);
    });
  }

  /* ---------- Gambar ---------- */
  function opsi(id, judul, daftar, nilai, kunci) {
    var h = saring(kunci === 'kabKota' ? 'kab' : kunci), n = U.hitung(h, function (p) { return p[kunci]; });
    $(id).innerHTML = '<option value="">' + judul + '</option>' + daftar.filter(function (x) { return n[x] || x === nilai; }).map(function (x) {
      return '<option value="' + aman(x) + '"' + (x === nilai ? ' selected' : '') + '>' + aman(x) + ' (' + angka(n[x] || 0) + ')</option>';
    }).join('');
  }
  function ubin(p, animasi) {
    return '<li' + (animasi ? ' data-u="foto"' : '') + '><a href="' + aman(alamat({ project: p.id })) + '" data-project="' + p.id + '"><div class="project-foto"><img src="' + aman(p.foto) + '" alt="" loading="lazy" width="960" height="640"><span class="pf-spes' + (s.bidang.indexOf(p.bidang) >= 0 ? ' cocok' : '') + '">' + aman(p.bidang) + '</span></div>' +
      '<h3>' + aman(p.judul) + '</h3><p>' + aman(konsultan[p.konsultanId].nama) + '</p><p>' + aman(p.kabKota) + '</p></a></li>';
  }
  function gambar(animasi) {
    var h = saring(), perTahun = U.hitung(h, function (p) { return p.tahun; });
    var tahunAda = TAHUN.filter(function (t) { return perTahun[t]; });
    /* Hasil yang sedikit tidak perlu disembunyikan per tahun */
    var tahunTampil = s.tahun || h.length <= SEKALI ? tahunAda : tahunAda.slice(0, batasTahun), sisaTahun = tahunAda.slice(tahunTampil.length, tahunTampil.length + SEKALI_TAHUN);
    if ($('q').value.trim() !== s.q) $('q').value = s.q;
    var nb = U.hitung(saring('bidang'), function (p) { return p.bidang; }), fokus = document.activeElement && document.activeElement.dataset.bidang;
    $('pfBidang').innerHTML = BIDANG.map(function (b) {
      return '<button type="button" data-bidang="' + aman(b) + '" aria-pressed="' + (s.bidang.indexOf(b) >= 0) + '">' + aman(b) + ' <span>' + angka(nb[b] || 0) + '<span class="visually-hidden"> project</span></span></button>';
    }).join('');
    if (fokus) $('pfBidang').querySelectorAll('button').forEach(function (b) { if (b.dataset.bidang === fokus) b.focus({ preventScroll: true }); });
    opsi('pfKab', 'Semua kabupaten/kota', D.kabKota, s.kab, 'kabKota');
    opsi('pfTahun', 'Semua tahun', TAHUN, s.tahun, 'tahun');
    $('jumlah').textContent = angka(h.length) + ' project';
    $('pfKonsultan').innerHTML = s.konsultan ? '<button type="button" data-lepas aria-label="Hapus filter anggota">Oleh ' + aman(konsultan[s.konsultan].nama) + ' <i class="bi bi-x-lg" aria-hidden="true"></i></button>' : '';
    $('pfSemuaTahun').hidden = !s.tahun;
    $('pfReset').hidden = !(s.q || s.kab || s.bidang.length || s.konsultan);
    $('pfHasil').innerHTML = tahunTampil.map(function (t) {
      var isi = h.filter(function (p) { return String(p.tahun) === t; }), n = isi.length;
      return '<section class="pf-tahun" aria-labelledby="t' + t + '"><h2 id="t' + t + '" tabindex="-1">' + t + '<span>' + angka(n) + ' project</span></h2><ul class="pf-petak">' +
        isi.slice(0, s.tahun ? batas : PER_TAHUN).map(function (p) { return ubin(p, animasi); }).join('') + '</ul>' +
        (!s.tahun && n > PER_TAHUN ? '<a class="btn btn-outline-primary pf-semua" href="' + aman(alamat({ tahun: t })) + '" data-tahun="' + t + '">Lihat semua ' + angka(n) + ' project ' + t + '</a>' : '') + '</section>';
    }).join('');
    $('kosong').hidden = !!h.length;
    $('pfLagi').hidden = s.tahun ? h.length <= batas : !sisaTahun.length;
    $('pfLagi').textContent = s.tahun ? 'Tampilkan ' + angka(Math.min(SEKALI, h.length - batas)) + ' project lagi' :
      'Tampilkan tahun sebelumnya (' + sisaTahun[0] + (sisaTahun.length > 1 ? '–' + sisaTahun[sisaTahun.length - 1] : '') + ')';
  }
  function ubah(beda, ganti) {
    Object.assign(s, beda); batas = SEKALI;
    if (!('tahun' in beda) || 'q' in beda) batasTahun = SEKALI_TAHUN; /* membuka satu tahun lalu kembali tidak melipat tahun lama lagi */
    gambar(); simpan(ganti);
  }
  function reset() { ubah({ q: '', kab: '', tahun: '', bidang: [], konsultan: '' }); }

  /* ---------- Detail project ---------- */
  var kotak = $('detail'), modal = new bootstrap.Modal(kotak), asal = 0;
  function isiDetail() {
    var p = project[s.project], k = konsultan[p.konsultanId], h = saring(), i = h.indexOf(p);
    if (i < 0) { h = semua; i = h.indexOf(p); }
    var lain = semua.filter(function (x) { return x.konsultanId === k.id && x !== p; });
    $('detailJudul').textContent = p.judul;
    $('detailFoto').src = p.foto;
    $('detailIsi').innerHTML = '<dl><div><dt>Spesialisasi</dt><dd>' + aman(p.bidang) + '</dd></div><div><dt>Lokasi</dt><dd>' + aman(p.kabKota) + '</dd></div><div><dt>Tahun</dt><dd>' + p.tahun + '</dd></div></dl>' +
      '<div class="detail-konsultan">' + U.cincin(k.kualifikasi, 46) + '<div><p>Dikerjakan oleh</p><h3>' + aman(k.nama) + '</h3><p>' + aman(k.deskripsi) + '</p>' +
      '<div class="d-flex flex-wrap column-gap-3"><a href="/direktori/detail/' + k.id + '">Lihat profil</a><a href="mailto:' + aman(k.email) + '">' + aman(k.email) + '</a></div></div></div>' +
      (lain.length ? '<h3 class="detail-lain">Project lain dari anggota ini</h3><ul>' + lain.map(function (x) { return '<li><a href="' + aman(alamat({ project: x.id })) + '" data-project="' + x.id + '">' + aman(x.judul) + '</a> <span>' + x.tahun + '</span></li>'; }).join('') + '</ul>' : '');
    $('detailMundur').disabled = i <= 0; $('detailMaju').disabled = i >= h.length - 1;
    $('detailMundur').dataset.ke = i > 0 ? h[i - 1].id : ''; $('detailMaju').dataset.ke = i < h.length - 1 ? h[i + 1].id : '';
    kotak.querySelector('.modal-body').scrollTop = 0;
  }
  function buka(id) { s.project = String(id); isiDetail(); simpan(true); modal.show(); }
  kotak.addEventListener('hidden.bs.modal', function () {
    var tuju = s.project || asal; s.project = ''; simpan(true);
    var a = document.querySelector('#pfHasil [data-project="' + tuju + '"]') || document.querySelector('[data-project="' + asal + '"]');
    if (a) a.focus({ preventScroll: true });
  });
  ['detailMundur', 'detailMaju'].forEach(function (id) { $(id).addEventListener('click', function () { if (this.dataset.ke) buka(this.dataset.ke); }); });

  /* ---------- Peristiwa ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-project],[data-tahun],[data-semua-tahun],[data-bidang],[data-reset],[data-lepas]');
    if (!t) return;
    if (t.dataset.project) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (!kotak.contains(t)) asal = t.dataset.project;
      buka(t.dataset.project);
    } else if (t.dataset.tahun) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); ubah({ tahun: t.dataset.tahun });
      $('jumlah').focus({ preventScroll: true }); $('jumlah').parentNode.scrollIntoView({ behavior: 'instant' });
    } else if ('semuaTahun' in t.dataset) {
      var dari = s.tahun; ubah({ tahun: '' });
      var judul = $('t' + dari) || $('jumlah');
      judul.focus({ preventScroll: true }); judul.parentNode.scrollIntoView({ behavior: 'instant' });
    } else if (t.dataset.bidang) ubah({ bidang: BIDANG.filter(function (b) { return (s.bidang.indexOf(b) >= 0) !== (b === t.dataset.bidang); }) });
    else { if ('reset' in t.dataset) reset(); else ubah({ konsultan: '' }); $('jumlah').focus({ preventScroll: true }); }
  });
  var tunggu;
  $('q').addEventListener('input', function () { clearTimeout(tunggu); tunggu = setTimeout(function () { ubah({ q: $('q').value.trim() }, true); }, 220); });
  $('pfForm').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(tunggu); ubah({ q: $('q').value.trim() }); });
  $('pfKab').addEventListener('change', function () { ubah({ kab: this.value }); });
  $('pfTahun').addEventListener('change', function () { ubah({ tahun: this.value }); });
  $('pfLagi').addEventListener('click', function () {
    var lama = document.querySelectorAll('#pfHasil [data-project]').length;
    if (s.tahun) batas += SEKALI; else batasTahun += SEKALI_TAHUN;
    gambar(); simpan(true);
    var a = document.querySelectorAll('#pfHasil [data-project]')[lama]; if (a) a.focus({ preventScroll: true });
  });
  window.addEventListener('popstate', function (e) { baca(); pulih(e.state); gambar(); if (s.project) { isiDetail(); modal.show(); } else modal.hide(); });

  function pulih(x) { batas = x && x.batas || SEKALI; batasTahun = x && x.batasTahun || SEKALI_TAHUN; }

  baca(); pulih(history.state); gambar(true); U.amati();
  if (s.project) { asal = s.project; isiDetail(); modal.show(); }
})();
