(function () {
  'use strict';
  var D = window.INKINDO_DATA, PETA = window.INKINDO_PETA, U = window.INKINDO, aman = U.aman, angka = U.angka;
  var tenang = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (id) { return document.getElementById(id); };
  var perKab = U.hitung(D.konsultan, function (k) { return k.kabKota; });
  var perBidang = U.hitung(D.konsultan, function (k) { return k.bidang; });
  var konsultan = {};
  D.konsultan.forEach(function (k) { konsultan[k.id] = k; });
  function keDirektori(kunci, nilai) { return '/direktori?' + new URLSearchParams([[kunci, nilai]]); }

  /* ---------- Pergantian foto: empat bilah membuka seperti kincir pada logo ---------- */
  function Kincir(wadah, cx, cy) {
    var dasar = document.createElement('div'), sayap = [0, 1, 2, 3].map(function () { return document.createElement('div'); });
    var giliran = 0;
    wadah.append(dasar);
    sayap.forEach(function (s) { s.style.visibility = 'hidden'; wadah.append(s); });
    function poli(t) { return 'polygon(' + t.map(function (p) { return p[0] + '% ' + p[1] + '%'; }).join(',') + ')'; }
    this.pasang = function (src, tanpaGerak) {
      var url = 'url("' + src + '")', ini = ++giliran, img = new Image();
      img.onload = function () {
        if (ini !== giliran) return;
        if (tanpaGerak || tenang.matches || !dasar.animate) { sayap.forEach(function (s) { s.style.visibility = 'hidden'; }); dasar.style.backgroundImage = url; return; }
        var x = cx(), y = cy, l = .15, c = [x, y];
        var tutup = [[c, [x, 0], [x, 0], c], [c, [100, y], [100, y], c], [c, [x, 100], [x, 100], c], [c, [0, y], [0, y], c]];
        var buka = [
          [[x - l, y + l], [x - l, 0], [100, 0], [100, y + l]], [[x - l, y - l], [100, y - l], [100, 100], [x - l, 100]],
          [[x + l, y - l], [x + l, 100], [0, 100], [0, y - l]], [[x + l, y + l], [0, y + l], [0, 0], [x + l, 0]]];
        Promise.all(sayap.map(function (s, i) {
          s.getAnimations().forEach(function (a) { a.cancel(); });
          s.style.backgroundImage = url; s.style.visibility = 'visible';
          return s.animate([{ clipPath: poli(tutup[i]) }, { clipPath: poli(buka[i]) }],
            { duration: 1000, delay: i * 110, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' }).finished;
        })).then(function () {
          dasar.style.backgroundImage = url;
          sayap.forEach(function (s) { s.style.visibility = 'hidden'; });
        }, function () { /* dibatalkan karena foto berikutnya sudah diminta */ });
      };
      img.src = src;
    };
  }

  /* ---------- Hero ---------- */
  /* index.html memakai satu foto tetap; index_baru.ejs masih memakai pergantian foto. */
  if ($('heroLatar')) fotoBergantian();

  function fotoBergantian() {
    var FOTO = [
      ['kalikuto', 'Jembatan Kalikuto, Batang–Kendal'], ['semarang-udara', 'Masjid Agung Jawa Tengah, Semarang'],
      ['lawang-sewu', 'Lawang Sewu, Semarang'], ['tol-semarang-solo', 'Jalan tol Semarang–Solo'], ['dieng', 'Dataran Tinggi Dieng']];
    var hero = new Kincir($('heroLatar'), function () { return window.innerWidth >= 992 ? 72 : 50; }, 46);
    var ke = 0, jalan = !tenang.matches, pewaktu;
    function tampil(i, awal) {
      ke = (i + FOTO.length) % FOTO.length;
      hero.pasang('/assets/img/hero/' + FOTO[ke][0] + '.jpg', awal);
      $('heroKet').textContent = FOTO[ke][1];
      clearTimeout(pewaktu);
      if (jalan) pewaktu = setTimeout(function () { tampil(ke + 1); }, 6500);
    }
    function setel() {
      $('heroJeda').innerHTML = '<i class="bi bi-' + (jalan ? 'pause' : 'play') + '-fill" aria-hidden="true"></i>';
      $('heroJeda').setAttribute('aria-label', jalan ? 'Hentikan pergantian foto' : 'Jalankan pergantian foto');
    }
    $('heroJeda').addEventListener('click', function () { jalan = !jalan; setel(); clearTimeout(pewaktu); if (jalan) tampil(ke + 1); });
    $('heroMundur').addEventListener('click', function () { tampil(ke - 1); });
    $('heroMaju').addEventListener('click', function () { tampil(ke + 1); });
    document.addEventListener('visibilitychange', function () {
      clearTimeout(pewaktu);
      if (!document.hidden && jalan) pewaktu = setTimeout(function () { tampil(ke + 1); }, 3000);
    });
    setel(); tampil(0, true);
  }

  $('jmlKonsultan').textContent = angka(D.konsultan.length);
  /* index.html: anggota aktif, tidak aktif, dan spesialisasi; index_baru.ejs: project dan kabupaten/kota. */
  if ($('jmlAktif')) {
    var jmlAktif = D.konsultan.filter(function (k) { return k.status === 'Aktif'; }).length;
    $('jmlAktif').textContent = angka(jmlAktif);
    $('jmlNonaktif').textContent = angka(D.konsultan.length - jmlAktif);
    $('jmlSpesialisasi').textContent = angka(D.bidang.length);
    hitungMundur([['jmlKonsultan', D.konsultan.length], ['jmlAktif', jmlAktif], ['jmlNonaktif', D.konsultan.length - jmlAktif], ['jmlSpesialisasi', D.bidang.length]]);
  }
  /* Angka turun dari MULAI ke nilai sebenarnya, sekali, saat ringkasan mulai terlihat.
     Agar angka naik dari nol, ganti MULAI menjadi 0. */
  function hitungMundur(daftar) {
    if (tenang.matches || !window.IntersectionObserver) return;
    var MULAI = Math.pow(10, String(D.konsultan.length).length) - 1, LAMA = 1800;
    function tulis(maju) {
      daftar.forEach(function (d) { $(d[0]).textContent = angka(Math.round(MULAI + (d[1] - MULAI) * maju)); });
    }
    tulis(0);
    var pantau = new IntersectionObserver(function (e) {
      if (!e.some(function (x) { return x.isIntersecting; })) return;
      pantau.disconnect();
      var awal;
      requestAnimationFrame(function langkah(t) {
        if (awal === undefined) awal = t;
        var x = Math.min(1, (t - awal) / LAMA);
        tulis(1 - Math.pow(1 - x, 3));
        if (x < 1) requestAnimationFrame(langkah);
      });
    }, { threshold: .6 });
    pantau.observe($(daftar[0][0]));
  }
  if ($('jmlProject')) $('jmlProject').textContent = angka(D.project.length);
  if ($('jmlKab')) $('jmlKab').textContent = angka(Object.keys(perKab).length);

  /* index.html memilih spesialisasi lewat select; index_baru.ejs masih memakai saran ketik. */
  if ($('cariBidang')) $('cariBidang').insertAdjacentHTML('beforeend', D.bidang.map(function (b) { return '<option>' + aman(b.nama) + '</option>'; }).join(''));
  if ($('saranBidang')) $('saranBidang').innerHTML = D.bidang.map(function (b) { return '<option value="' + aman(b.nama) + '">'; }).join('');
  $('cariKab').insertAdjacentHTML('beforeend', D.kabKota.map(function (k) { return '<option>' + aman(k) + '</option>'; }).join(''));
  $('formCari').addEventListener('submit', function (e) {
    e.preventDefault();
    var p = new URLSearchParams(), q = $('cariQ').value.trim();
    if (q) p.set('q', q);
    if ($('cariBidang') && $('cariBidang').value) p.set('bidang', $('cariBidang').value);
    if ($('cariKab').value) p.set('kab', $('cariKab').value);
    location.href = '/direktori' + (p.toString() ? '?' + p : '');
  });

  /* ---------- Bidang ---------- */
  $('daftarBidang').innerHTML = D.bidang.map(function (b, i) {
    return '<li data-u><a href="' + keDirektori('bidang', b.nama) + '" data-i="' + i + '"' + (i ? '' : ' class="aktif"') + '>' +
      '<span class="bidang-nama">' + aman(b.nama) + '</span><span class="bidang-cakupan">' + aman(b.cakupan) + '</span>' +
      '<span class="bidang-jumlah"><b>' + angka(perBidang[b.nama] || 0) + '</b> anggota</span></a></li>';
  }).join('');
  if (window.matchMedia('(min-width: 992px)').matches) {
    var fotoBidang = new Kincir($('fotoBidang'), function () { return 50; }, 50), kini = 0;
    fotoBidang.pasang(D.bidang[0].foto, true);
    ['mouseover', 'focusin'].forEach(function (ev) {
      $('daftarBidang').addEventListener(ev, function (e) {
        var a = e.target.closest('a');
        if (!a || +a.dataset.i === kini) return;
        kini = +a.dataset.i;
        $('daftarBidang').querySelectorAll('a').forEach(function (x) { x.classList.toggle('aktif', x === a); });
        fotoBidang.pasang(D.bidang[kini].foto);
      });
    });
  }

  /* ---------- Project terbaru ---------- */
  $('daftarProject').innerHTML = D.project.slice().sort(function (a, b) { return b.tahun - a.tahun || a.id - b.id; }).slice(0, 5).map(function (p) {
    var k = konsultan[p.konsultanId];
    return '<li data-u="foto"><a href="' + keDirektori('q', k.nama) + '"><div class="project-foto"><img src="' + aman(p.foto) + '" alt="" loading="lazy" width="960" height="640"></div>' +
      '<h3>' + aman(p.judul) + '</h3><p>' + aman(k.nama) + '</p><p>' + aman(p.kabKota) + ', ' + p.tahun + '</p></a></li>';
  }).join('');

  /* ---------- Peta ---------- */
  function tingkat(n) { return n >= 5 ? 4 : n >= 3 ? 3 : n; }
  var urut = Object.keys(perKab).sort(function (a, b) { return perKab[b] - perKab[a] || a.localeCompare(b, 'id'); });
  var tiga = urut.slice(0, 3), wil = {};
  PETA.wilayah.forEach(function (w) { wil[w.nama] = w; });
  var kj = PETA.karimunjawa;
  var pin = tiga.map(function (nama, i) {
    var w = wil[nama], y = w.y - (i ? 74 : 128), lebar = Math.max(nama.length * 10.2, 112) + 26, t = ' style="--t:' + (1300 + i * 220) + 'ms"';
    return '<g class="pin pin-lebar"' + t + '><line x1="' + w.x + '" y1="' + w.y + '" x2="' + w.x + '" y2="' + y + '"/>' +
      '<rect x="' + (w.x - 6) + '" y="' + (w.y - 6) + '" width="12" height="12" transform="rotate(45 ' + w.x + ' ' + w.y + ')"/>' +
      '<rect x="' + (w.x - 1) + '" y="' + (y - 28) + '" width="' + lebar + '" height="54"/>' +
      '<text x="' + (w.x + 12) + '" y="' + (y - 6) + '">' + aman(nama) + '</text><text class="kecil" x="' + (w.x + 12) + '" y="' + (y + 15) + '">' + angka(perKab[nama]) + ' anggota</text></g>' +
      '<g class="pin pin-hp"' + t + '><rect x="' + (w.x - 27) + '" y="' + (w.y - 27) + '" width="54" height="54" transform="rotate(45 ' + w.x + ' ' + w.y + ')"/><text x="' + w.x + '" y="' + (w.y + 13) + '" text-anchor="middle">' + (i + 1) + '</text></g>';
  }).join('');
  /* SVG diperlakukan sebagai gambar; daftar tautan di sampingnya memuat data yang sama untuk papan ketik dan pembaca layar. */
  $('peta').innerHTML = '<svg class="peta-svg" viewBox="0 0 ' + PETA.lebar + ' ' + (PETA.tinggi + 16) + '" role="img" aria-label="Peta 35 kabupaten dan kota di Jawa Tengah. Terbanyak: ' +
    tiga.map(function (n) { return aman(n) + ' ' + perKab[n] + ' anggota'; }).join(', ') + '.">' +
    '<path class="peta-tebal" transform="translate(0 14)" d="' + PETA.wilayah.map(function (w) { return w.d; }).join('') + '"/>' +
    PETA.wilayah.map(function (w, i) {
      return '<path class="wil t' + tingkat(perKab[w.nama] || 0) + '" data-i="' + i + '" style="--t:' + Math.round(w.x * 1.05) + 'ms" d="' + w.d + '"/>';
    }).join('') +
    '<rect class="peta-sisip" x="' + (kj[0] - 12) + '" y="' + (kj[1] - 10) + '" width="' + (kj[2] - kj[0] + 24) + '" height="' + (kj[3] - kj[1] + 24) + '"/>' +
    '<text class="peta-laut" x="' + (kj[0] - 20) + '" y="' + (kj[1] + 22) + '" text-anchor="end">Kepulauan Karimunjawa</text>' +
    '<text class="peta-laut" x="190" y="150">Laut Jawa</text><text class="peta-laut" x="120" y="610">Samudra Hindia</text>' + pin + '</svg><div class="peta-info" hidden></div>';
  var info = $('peta').querySelector('.peta-info');
  $('peta').addEventListener('pointermove', function (e) {
    var p = e.target.closest('.wil');
    info.hidden = !p;
    if (!p) return;
    var w = PETA.wilayah[p.dataset.i], r = this.getBoundingClientRect(), n = perKab[w.nama] || 0;
    info.innerHTML = '<b>' + aman(w.nama) + '</b><br>' + (n ? angka(n) + ' anggota' : 'Belum ada anggota');
    var s = info.offsetWidth / 2;
    info.style.left = Math.min(Math.max(e.clientX - r.left, s), r.width - s) + 'px';
    info.style.top = e.clientY - r.top + 'px';
  });
  $('peta').addEventListener('pointerleave', function () { info.hidden = true; });
  $('peta').addEventListener('click', function (e) {
    var p = e.target.closest('.wil');
    if (p) location.href = keDirektori('kab', PETA.wilayah[p.dataset.i].nama);
  });
  $('legenda').innerHTML = ['Belum ada', '1', '2', '3–4', '5 atau lebih'].map(function (t, i) { return '<li><i class="t' + i + '"></i>' + t + '</li>'; }).join('');
  $('tigaTeratas').innerHTML = tiga.map(function (n, i) {
    return '<li data-u><a href="' + keDirektori('kab', n) + '"><span class="peringkat">' + (i + 1) + '</span><strong>' + aman(n) + '</strong><span>' + angka(perKab[n]) + ' anggota</span></a></li>';
  }).join('');
  $('semuaWilayah').innerHTML = D.kabKota.map(function (n) {
    return '<li>' + (perKab[n] ? '<a href="' + keDirektori('kab', n) + '">' + aman(n) + ' (' + perKab[n] + ')</a>' : '<span>' + aman(n) + ' (0)</span>') + '</li>';
  }).join('');

  /* ---------- Berita ---------- */
  var berita = D.berita.slice().sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); });
  var meta = U.metaBerita;
  $('beritaUtama').innerHTML = '<a class="berita-utama" href="/berita/detail/' + berita[0].id + '">' + meta(berita[0]) + '<h3>' + aman(berita[0].judul) + '</h3><p class="mb-0">' + aman(berita[0].ringkasan) + '</p></a>';
  $('daftarBerita').innerHTML = berita.slice(1, 5).map(function (b) {
    return '<li data-u>' + meta(b) + '<a href="/berita/detail/' + b.id + '"><h3>' + aman(b.judul) + '</h3></a></li>';
  }).join('');

  U.amati();
})();
