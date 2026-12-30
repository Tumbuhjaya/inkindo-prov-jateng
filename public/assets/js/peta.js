(function () {
  'use strict';
  var D = window.INKINDO_DATA, U = window.INKINDO, aman = U.aman, angka = U.angka;
  var $ = function (id) { return document.getElementById(id); };
  var BIDANG = D.bidang.map(function (b) { return b.nama; }), konsultan = {}, wilayah = {}, W = window.INKINDO_WILAYAH;
  var jmlProject = U.hitung(D.project, function (p) { return p.konsultanId; });
  var tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rapi(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  /* data-cari="nama" pada kolom pencarian: cocokkan nama perusahaan saja. Tanpa itu (halaman .ejs), nama dan spesialisasi. */
  var hanyaNama = $('q').dataset.cari === 'nama';
  D.konsultan.forEach(function (k) { konsultan[k.id] = k; k._cari = ' ' + rapi(hanyaNama ? k.nama : k.nama + ' ' + k.bidang.join(' ')); });

  /* ---------- Keadaan <-> URL: q, kab, bidang, konsultan (id terpilih) ---------- */
  var s;
  function baca() {
    var p = new URLSearchParams(location.search);
    function sah(v, d) { return d.find(function (x) { return x.toLowerCase() === (v || '').toLowerCase(); }) || ''; }
    s = { q: (p.get('q') || '').trim(), kab: sah(p.get('kab'), D.kabKota), bidang: sah(p.get('bidang'), BIDANG), konsultan: konsultan[p.get('konsultan')] ? p.get('konsultan') : '' };
  }
  function simpan(ganti) {
    var p = new URLSearchParams();
    Object.keys(s).forEach(function (k) { if (s[k]) p.set(k, s[k]); });
    try { history[ganti ? 'replaceState' : 'pushState'](null, '', location.pathname + (p.toString() ? '?' + p : '')); } catch (e) { /* tetap jalan tanpa URL */ }
  }
  function saring(lewati) {
    var kata = rapi(s.q).split(' ').filter(Boolean);
    return D.konsultan.filter(function (k) {
      return kata.every(function (w) { return k._cari.indexOf(' ' + w) >= 0 || (w.length > 2 && k._cari.indexOf(w) >= 0); }) &&
        (lewati === 'kab' || !s.kab || k.kabKota === s.kab) && (lewati === 'bidang' || !s.bidang || k.bidang.indexOf(s.bidang) >= 0);
    });
  }

  baca();

  /* ---------- Peta ---------- */
  var peta = L.map('petaBesar', { zoomControl: false, zoomSnap: .25, minZoom: 6.5, maxZoom: 18, scrollWheelZoom: false, zoomAnimation: !tenang, fadeAnimation: !tenang });
  L.control.scale({ imperial: false, position: 'bottomright' }).addTo(peta);
  L.control.zoom({ position: 'bottomright', zoomInTitle: 'Perbesar', zoomOutTitle: 'Perkecil' }).addTo(peta);
  var kendaliPenuh = L.control({ position: 'bottomright' });
  kendaliPenuh.onAdd = function () { L.DomEvent.disableClickPropagation($('ptPenuh')); return $('ptPenuh'); };
  kendaliPenuh.addTo(peta);
  peta.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  /* Roda tetikus baru memperbesar setelah peta diklik, supaya halaman tetap bisa digulir */
  peta.on('click focus', function () { peta.scrollWheelZoom.enable(); });
  peta.getContainer().addEventListener('mouseleave', function () { peta.scrollWheelZoom.disable(); });

  /* Tiap kabupaten/kota punya warna sendiri (assets/data/warna-wilayah.js). Wilayah yang tidak cocok
     dengan filter memudar. Makin dekat dan pada mode satelit, warna menipis supaya peta dasarnya terbaca. */
  var hitungan = {}, perKualifikasi = {}, jenis = document.querySelector('[name=jenis]:checked').value; /* bawaan: Satelit, diatur di peta.html */
  var KUALIFIKASI = D.kualifikasi.slice().reverse(); /* Besar, Menengah, Kecil */
  function jumlahKualifikasi(nama, q) { return (perKualifikasi[nama + '|' + q] || 0); }
  function ringkasan(nama) {
    var n = hitungan[nama] || 0;
    return '<p class="ringkas-nama">' + aman(nama) + '</p><p>' + (n ? angka(n) + ' anggota' : 'Belum ada anggota') + (s.q || s.bidang ? ' yang cocok dengan filter' : '') + '</p>' +
      (n ? '<ul>' + KUALIFIKASI.map(function (q) { var j = jumlahKualifikasi(nama, q); return '<li' + (j ? '' : ' class="nol"') + '>' + '<span>' + q + '</span><b>' + angka(j) + '</b></li>'; }).join('') + '</ul>' : '');
  }
  function fokus() { return s.kab || (s.konsultan ? konsultan[s.konsultan].kabKota : ''); }
  function redup(nama) { var f = fokus(); return f ? f !== nama : !!(s.q || s.bidang) && !hitungan[nama]; }
  /* Garis wilayah terpilih mengikuti tema (--peta-pilih di peta.css) */
  var GARIS_PILIH = getComputedStyle(document.documentElement).getPropertyValue('--peta-pilih').trim() || '#06304f';
  function gaya(f) {
    var nama = f.properties.nama, pilih = nama === fokus(), pekat = (jenis === 'hybrid' ? .7 : .82) * (peta.getZoom() >= 11 ? .4 : 1);
    return { color: pilih ? GARIS_PILIH : '#fff', weight: pilih ? 4 : 1.5, opacity: 1, fillColor: W[nama].warna, fillOpacity: redup(nama) ? pekat * .3 : pekat };
  }
  /* Ruang untuk plat SIMPRO di tepi atas; 0 bila platnya tidak ada atau tersembunyi */
  function ruangPlat() { var e = document.querySelector('.pt-plat'); return e ? e.offsetHeight : 0; }
  peta.fitBounds(L.geoJSON(window.INKINDO_BATAS).getBounds(), { paddingTopLeft: [10, 10 + ruangPlat()], paddingBottomRight: [10, 10] });
  var batas = L.geoJSON(window.INKINDO_BATAS, {
    attribution: 'Batas wilayah: geoBoundaries',
    style: gaya,
    onEachFeature: function (f, l) {
      var nama = f.properties.nama;
      wilayah[nama] = l;
      /* Ringkasan saat disorot. Di layar sentuh, daftarnya ada di panel setelah wilayah diketuk. */
      if (window.matchMedia('(hover: hover)').matches) {
        l.bindTooltip(function () { return ringkasan(nama); }, { sticky: true, opacity: 1, offset: [14, 0], className: 'ringkas-wilayah' });
        l.on('mouseover mousemove', function (e) {
          /* Jaga supaya tidak terpotong tepi atas atau bawah peta */
          var el = l.getTooltip().getElement(); if (!el) return;
          var y = e.containerPoint.y, sisi = el.offsetHeight / 2 + 10;
          el.style.marginTop = Math.max(sisi, Math.min(peta.getSize().y - sisi, y)) - y + 'px';
        });
      }
      l.on({
        /* Klik wilayah: saring dan tampilkan daftarnya. Klik lagi: batal. */
        click: function () { l.closeTooltip(); var baru = s.kab === nama ? '' : nama; if (baru) panel(true); ubah({ kab: baru }); },
        mouseover: function () { if (nama !== fokus()) l.setStyle({ weight: 4 }).bringToFront(); },
        mouseout: function () { l.setStyle(gaya(f)); if (fokus()) wilayah[fokus()].bringToFront(); }
      });
    }
  }).addTo(peta);

  /* ---------- Label nama wilayah ---------- */
  /* Bila sempit, label digeser ke tepi titik tengahnya; bila tetap bertabrakan, disembunyikan sampai peta diperbesar. */
  var label = L.layerGroup().addTo(peta), teks = {};
  function urut(n) { return /^Kota/.test(n) ? 1 : 0; }
  D.kabKota.slice().sort(function (a, b) { return urut(a) - urut(b); }).forEach(function (nama) {
    var i = nama.indexOf(' ');
    teks[nama] = L.marker(W[nama].titik, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'nama-wilayah' + (urut(nama) ? ' kota' : ''), iconSize: [0, 0], html: '<span><small>' + aman(nama.slice(0, i)) + '</small> ' + aman(nama.slice(i + 1)) + '</span>' }) }).addTo(label);
  });
  function tataLabel() {
    if (!peta.hasLayer(label)) return;
    /* Saat peta kecil (HP), nama ditulis satu baris tanpa "Kab." supaya lebih banyak yang muat */
    peta.getContainer().classList.toggle('nama-ringkas', peta.getZoom() < 8);
    var isi = [], f = fokus(), daftar = Object.keys(teks);
    if (f) daftar = [f].concat(daftar.filter(function (n) { return n !== f; }));
    var ukuran = daftar.map(function (n) { var e = teks[n].getElement().firstChild; return [e.offsetWidth, e.offsetHeight]; });
    daftar.forEach(function (nama, k) {
      var p = peta.latLngToLayerPoint(W[nama].titik), w = ukuran[k][0], t = ukuran[k][1], e = teks[nama].getElement(), geser = null;
      var coba = [[0, 0], [0, -t * .5], [0, t * .5], [w * .3, 0], [-w * .3, 0], [0, -t], [0, t], [w * .3, -t * .7], [-w * .3, -t * .7], [w * .3, t * .7], [-w * .3, t * .7]];
      for (var c = 0; c < coba.length && !geser; c++) {
        var x = p.x + coba[c][0], y = p.y + coba[c][1], kotak = [x - w / 2, y - t / 2, x + w / 2, y + t / 2];
        if (!isi.some(function (q) { return kotak[0] < q[2] + 2 && kotak[2] > q[0] - 2 && kotak[1] < q[3] && kotak[3] > q[1]; })) { geser = coba[c]; isi.push(kotak); }
      }
      e.classList.toggle('sembunyi', !geser);
      e.classList.toggle('redup', redup(nama));
      if (geser) e.firstChild.style.transform = 'translate(calc(-50% + ' + geser[0] + 'px), calc(-50% + ' + geser[1] + 'px))';
    });
  }
  function segarkan() { batas.setStyle(gaya); if (fokus()) wilayah[fokus()].bringToFront(); tataLabel(); }
  peta.on('zoomend', segarkan);
  if (document.fonts) document.fonts.ready.then(tataLabel);

  /* ---------- Info konsultan: muncul di tengah wilayahnya, bukan di alamatnya ---------- */
  function isiPopup(k) {
    var n = jmlProject[k.id] || 0;
    return '<div class="popup-kons"><h3>' + aman(k.nama) + '</h3><p>' + aman(k.kabKota) + ', kualifikasi ' + k.kualifikasi.toLowerCase() + '</p><p>' + aman(k.bidang.join(', ')) + '</p>' +
      '<p class="popup-tautan"><a href="/direktori/detail/' + k.id + '">Lihat profil</a>' + (n ? '<a href="/portofolio?konsultan=' + k.id + '">' + angka(n) + ' portofolio</a>' : '') + '</p></div>';
  }
  function pilih(id, langsung) {
    peta.closePopup();
    s.konsultan = String(id); simpan(true); tandai();
    var k = konsultan[id], kecil = window.innerWidth < 992;
    function buka() {
      if (s.konsultan !== String(id)) return;
      /* Jarak atas: di bawah tombol-tombol peta */
      L.popup({ offset: [0, -8], maxWidth: kecil ? 265 : 290, autoPanPaddingTopLeft: [12, window.innerWidth < 576 ? 120 : 68], autoPanPaddingBottomRight: [12, 40] })
        .setLatLng(W[k.kabKota].titik).setContent(isiPopup(k)).openOn(peta);
    }
    arahkan(langsung);
    if (langsung || tenang) buka(); else peta.once('moveend', buka);
  }
  function tandai() {
    segarkan();
    document.querySelectorAll('#ptDaftar [data-id]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === s.konsultan); });
  }
  peta.on('popupclose', function () { if (s.konsultan) { s.konsultan = ''; simpan(true); tandai(); } });

  /* ---------- Google Maps sebagai peta dasar (lewat Maps JavaScript API resmi) ---------- */
  var dasar;
  function pasangDasar() {
    if (!(window.google && google.maps)) return;
    if (dasar) peta.removeLayer(dasar);
    dasar = L.gridLayer.googleMutant({ type: jenis, maxZoom: 21 }).addTo(peta);
  }
  function gagalGoogle() { $('ptGagal').hidden = false; }
  window.inkindoGoogleSiap = pasangDasar;
  window.gm_authFailure = gagalGoogle;
  var skrip = document.createElement('script'), kunci = (window.INKINDO_KONFIG || {}).googleMapsKey;
  skrip.src = 'https://maps.googleapis.com/maps/api/js?' + (kunci ? 'key=' + encodeURIComponent(kunci) + '&' : '') + 'callback=inkindoGoogleSiap&loading=async&language=id&region=ID';
  skrip.async = true; skrip.onerror = gagalGoogle;
  document.head.appendChild(skrip);
  document.querySelectorAll('[name=jenis]').forEach(function (r) { r.addEventListener('change', function () { jenis = r.value; pasangDasar(); segarkan(); }); });
  $('ptBatas').addEventListener('change', function () { if (this.checked) { batas.addTo(peta); label.addTo(peta); tataLabel(); } else { peta.removeLayer(batas); peta.removeLayer(label); } });

  /* ---------- Panel buka-tutup dan layar penuh ---------- */
  var wadah = document.querySelector('.pt'), saklar = $('ptSaklar'), lebar = window.matchMedia('(min-width: 992px)');
  function terbuka() { return wadah.classList.contains('panel-buka'); }
  function tulisSaklar() {
    var n = [s.q, s.kab, s.bidang].filter(Boolean).length;
    saklar.querySelector('span').textContent = terbuka() ? 'Sembunyikan panel' : 'Cari dan filter' + (n ? ' (' + n + ')' : '');
    saklar.setAttribute('aria-expanded', terbuka());
  }
  function panel(buka, fokus) {
    wadah.classList.toggle('panel-buka', buka);
    tulisSaklar();
    if (fokus) (buka && !lebar.matches ? $('ptTutup') : saklar).focus({ preventScroll: true });
  }
  saklar.addEventListener('click', function () { panel(!terbuka(), true); });
  $('ptTutup').addEventListener('click', function () { panel(false, true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && terbuka() && !lebar.matches) panel(false, true); });
  /* Panel selalu mulai tertutup (lihat peta.html). */
  tulisSaklar();
  if ('ResizeObserver' in window) new ResizeObserver(function () { peta.invalidateSize({ pan: true, animate: false }); }).observe($('petaBesar'));

  var penuh = $('ptPenuh');
  penuh.hidden = !document.fullscreenEnabled;
  penuh.addEventListener('click', function () { if (document.fullscreenElement) document.exitFullscreen(); else wadah.requestFullscreen(); });
  document.addEventListener('fullscreenchange', function () {
    var ya = !!document.fullscreenElement;
    penuh.setAttribute('aria-label', ya ? 'Keluar dari layar penuh' : 'Layar penuh');
    penuh.firstElementChild.className = 'bi bi-' + (ya ? 'fullscreen-exit' : 'arrows-fullscreen');
  });

  /* ---------- Isi panel ---------- */
  function opsi(id, judul, daftar, nilai, n) {
    $(id).innerHTML = '<option value="">' + judul + '</option>' + daftar.map(function (x) { return '<option value="' + aman(x) + '"' + (x === nilai ? ' selected' : '') + '>' + aman(x) + ' (' + angka(n[x] || 0) + ')</option>'; }).join('');
  }
  function gambar() {
    var h = saring().sort(function (a, b) { return a.kabKota.localeCompare(b.kabKota, 'id') || a.nama.slice(3).localeCompare(b.nama.slice(3), 'id'); });
    hitungan = U.hitung(saring('kab'), function (k) { return k.kabKota; });
    perKualifikasi = U.hitung(saring('kab'), function (k) { return k.kabKota + '|' + k.kualifikasi; });
    if ($('q').value.trim() !== s.q) $('q').value = s.q;
    opsi('ptKab', 'Semua kabupaten/kota', D.kabKota, s.kab, hitungan);
    opsi('ptBidang', 'Semua spesialisasi', BIDANG, s.bidang, U.hitung(saring('bidang'), function (k) { return k.bidang; }));
    $('jumlah').textContent = angka(h.length) + ' anggota' + (s.kab ? ' di ' + s.kab : ' di ' + angka(Object.keys(hitungan).length) + ' kabupaten/kota');
    $('ptReset').hidden = !(s.q || s.kab || s.bidang);
    /* Tanpa wilayah atau kata pencarian: jumlah anggota per kabupaten/kota. Selain itu: daftar konsultannya. */
    var perWilayah = !s.kab && !s.q;
    $('ptKembali').hidden = !s.kab;
    $('ptDaftar').classList.toggle('per-wilayah', perWilayah);
    $('ptDaftar').innerHTML = perWilayah ? D.kabKota.slice().sort(function (a, b) { return (hitungan[b] || 0) - (hitungan[a] || 0); }).map(function (w) {
      var n = hitungan[w] || 0;
      return '<li><button type="button" data-kab="' + aman(w) + '"' + (n ? '' : ' class="nol"') + '><i style="background:' + W[w].warna + '" aria-hidden="true"></i><span>' + aman(w) + '</span><b>' + angka(n) + '<span class="visually-hidden"> anggota</span></b></button></li>';
    }).join('') : h.map(function (k) {
      return '<li><button type="button" data-id="' + k.id + '" aria-pressed="' + (String(k.id) === s.konsultan) + '"><span><b>' + aman(k.nama) + '</b>' + aman(k.kabKota) + ', kualifikasi ' + k.kualifikasi.toLowerCase() + '</span></button></li>';
    }).join('');
    $('ptDaftar').scrollTop = 0;
    $('kosong').hidden = !!h.length;
    tulisSaklar();
    segarkan();
  }
  function arahkan(langsung) {
    var f = fokus(), b = f ? wilayah[f].getBounds() : batas.getBounds(), atur = { paddingTopLeft: [20, 20 + ruangPlat()], paddingBottomRight: [20, 20], maxZoom: 13, duration: .8 };
    if (langsung || tenang) { atur.animate = false; peta.fitBounds(b, atur); } else peta.flyToBounds(b, atur);
  }
  function ubah(beda, ganti) {
    var pindah = 'kab' in beda && beda.kab !== s.kab;
    peta.closePopup();
    Object.assign(s, { konsultan: '' }, beda); gambar(); simpan(ganti);
    if (pindah) arahkan();
  }
  var tunggu;
  $('q').addEventListener('input', function () { clearTimeout(tunggu); tunggu = setTimeout(function () { ubah({ q: $('q').value.trim() }, true); }, 220); });
  $('ptForm').addEventListener('submit', function (e) { e.preventDefault(); });
  $('ptKab').addEventListener('change', function () { ubah({ kab: this.value }); });
  $('ptBidang').addEventListener('change', function () { ubah({ bidang: this.value }); });
  $('ptReset').addEventListener('click', function () { ubah({ q: '', kab: '', bidang: '' }); $('jumlah').focus({ preventScroll: true }); });
  $('ptKembali').addEventListener('click', function () { ubah({ kab: '' }); $('jumlah').focus({ preventScroll: true }); });
  $('ptDaftar').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.kab) { ubah({ kab: b.dataset.kab }); $('jumlah').focus({ preventScroll: true }); return; }
    if (!lebar.matches) panel(false, true);
    pilih(b.dataset.id);
  });
  window.addEventListener('popstate', function () { baca(); gambar(); arahkan(); });

  gambar();
  if (s.konsultan) pilih(s.konsultan, true); else if (s.kab) arahkan(true);
  U.amati();
})();
