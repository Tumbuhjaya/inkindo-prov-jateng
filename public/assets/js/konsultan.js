/* Profil satu konsultan: /direktori/detail/12. Id dikirim template lewat data-id di #ksTata. */
(function () {
  'use strict';
  var D = window.INKINDO_DATA, U = window.INKINDO, aman = U.aman, angka = U.angka;
  var $ = function (id) { return document.getElementById(id); };
  var id = $('ksTata').dataset.id;
  var k = D.konsultan.find(function (x) { return String(x.id) === id; });

  if (!k) {
    document.title = 'Anggota tidak ditemukan | SIMPRO INKINDO Jawa Tengah';
    $('ksTata').outerHTML = '<div class="kosong-hasil"><h1 class="h2">Anggota ini tidak ditemukan</h1><p>Alamatnya mungkin salah atau profilnya sudah dihapus.</p><a class="btn btn-primary" href="/direktori">Cari di direktori</a></div>';
    return;
  }

  function milik(d) { return d.filter(function (x) { return x.konsultanId === k.id; }).sort(function (a, b) { return b.tahun - a.tahun || a.id - b.id; }); }
  var project = milik(D.project), penghargaan = milik(D.penghargaan), karya = milik(D.karyaIlmiah);
  function urlProject(p) { return '/portofolio?konsultan=' + k.id + '&amp;project=' + p.id; }
  var email = 'mailto:' + aman(k.email) + '?subject=' + encodeURIComponent('Pertanyaan untuk ' + k.nama);
  /* 0800-… menjadi 62800…, format yang diminta wa.me */
  var wa = 'https://wa.me/' + k.whatsapp.replace(/\D/g, '').replace(/^0/, '62') + '?text=' + encodeURIComponent('Halo ' + k.nama + ', saya menemukan profil Anda di website INKINDO Jawa Tengah.');
  var anggotaAktif = k.status === 'Aktif';
  document.title = k.nama + ' | SIMPRO INKINDO Jawa Tengah';

  /* ---------- Kartu identitas ---------- */
  /* Inisial menempati ruang logo sampai konsultan mengunggah logonya sendiri */
  var inisial = k.nama.replace(/^(PT|CV) (Contoh )?/, '').split(' ').slice(0, 2).map(function (x) { return x[0]; }).join('');
  var korwil = Object.keys(D.korwil).find(function (x) { return D.korwil[x].indexOf(k.kabKota) >= 0; });
  var FAKTA = [['Direktur/penanggung jawab', aman(k.direktur)], ['No. anggota', aman(k.noAnggota)], ['No. sertifikat', aman(k.noSertifikat)], ['Korwil', aman(korwil)], ['No. fax', aman(k.fax)], ['Kualifikasi', k.kualifikasi], ['Anggota sejak', k.anggotaSejak], ['Project', project.length, 'project'], ['Penghargaan', penghargaan.length, 'prestasi', 'penghargaan'], ['Karya ilmiah', karya.length, 'prestasi', 'karya']];
  $('ksKartu').innerHTML = '<div class="ks-atas"><div class="ks-inisial" aria-hidden="true"><span>' + aman(inisial) + '</span></div>' +
    '<p class="ks-status' + (anggotaAktif ? '' : ' non') + '"><i class="bi bi-' + (anggotaAktif ? 'check' : 'x') + '-circle-fill" aria-hidden="true"></i> ' + (anggotaAktif ? 'Anggota aktif' : 'Tidak aktif') + '</p></div><h1>' + aman(k.nama) + '</h1>' +
    '<p class="ks-alamat"><i class="bi bi-geo-alt-fill" aria-hidden="true"></i><span><span class="visually-hidden">Alamat: </span>' + aman(k.alamat) + '</span></p>' +
    '<ul class="ks-bidang" aria-label="Spesialisasi">' + k.bidang.map(function (b) { return '<li><a href="/direktori?' + new URLSearchParams([['bidang', b]]) + '">' + aman(b) + '</a></li>'; }).join('') + '</ul>' +
    '<div class="ks-hubungi"><a class="btn btn-primary" href="' + email + '"><i class="bi bi-envelope" aria-hidden="true"></i> Kirim email</a>' +
    '<a class="btn btn-outline-primary" href="' + wa + '" target="_blank" rel="noopener"><i class="bi bi-whatsapp" aria-hidden="true"></i> WhatsApp ' + aman(k.whatsapp) + '</a>' +
    '<a class="btn btn-outline-primary" href="tel:' + k.telepon.replace(/\D/g, '') + '"><i class="bi bi-telephone" aria-hidden="true"></i> <span class="visually-hidden">Telepon </span>' + aman(k.telepon) + '</a></div>' +
    '<dl>' + FAKTA.filter(function (f) { return f[1]; }).map(function (f) {
      return '<div><dt>' + f[0] + '</dt><dd>' + (f[2] ? '<a href="#' + f[2] + '"' + (f[3] ? ' data-ke="' + f[3] + '"' : '') + ' aria-label="' + f[0] + ': ' + f[1] + ', lihat daftarnya">' + angka(f[1]) + '</a>' : f[1]) + '</dd></div>';
    }).join('') + '</dl>' +
    '<button type="button" class="btn btn-link px-0" id="salin"><i class="bi bi-link-45deg" aria-hidden="true"></i> <span>Salin tautan profil</span></button><p class="visually-hidden" id="salinInfo" role="status"></p>';
  U.pasangSalin($('salin'), $('salinInfo'));
  function ukurKartu() { $('ksKartu').style.setProperty('--tinggi-kartu', $('ksKartu').offsetHeight + 'px'); }
  if ('ResizeObserver' in window) new ResizeObserver(ukurKartu).observe($('ksKartu')); else ukurKartu();

  /* ---------- Penjelajah project: menyorot daftar mengganti foto ---------- */
  $('ksSemua').hidden = !project.length;
  $('ksSemua').href = '/portofolio?konsultan=' + k.id;
  /* TERBARU data teratas ditonjolkan; bila datanya lebih banyak, semuanya juga ada di tabel */
  var TERBARU = 5, terbaru = project.slice(0, TERBARU);
  if (project.length > TERBARU) $('judulProject').textContent = 'Project terbaru';
  $('ksJelajah').className = 'ks-jelajah';
  $('ksJelajah').innerHTML = project.length ? '<div class="ks-panggung" id="ksPanggung"><a id="ksDetail">Lihat detail project</a></div><ul class="ks-daftar">' + terbaru.map(function (p) {
    return '<li><button type="button" data-project="' + p.id + '" aria-pressed="false"><b>' + aman(p.judul) + '</b><span>' + aman(p.bidang) + ', ' + aman(p.kabKota) + ', ' + p.tahun + '</span></button></li>';
  }).join('') + '</ul>' : '<p class="ks-kosong ks-daftar">Anggota ini belum menampilkan project. Tanyakan pengalaman kerjanya lewat email, WhatsApp, atau telepon.</p>';

  var aktif;
  function pilih(p) {
    if (!p || p === aktif) return;
    var pertama = !aktif, gambar = new Image();
    aktif = p;
    gambar.alt = ''; gambar.src = '/' + p.foto;
    if (!pertama) gambar.className = 'masuk';
    $('ksPanggung').insertBefore(gambar, $('ksDetail'));
    /* Sisakan dua foto: yang baru menyapu di atas yang lama */
    var semua = $('ksPanggung').querySelectorAll('img');
    for (var i = 0; i < semua.length - 2; i++) semua[i].remove();
    $('ksDetail').setAttribute('href', urlProject(p).replace('&amp;', '&'));
    $('ksDetail').setAttribute('aria-label', 'Lihat detail project: ' + p.judul);
    document.querySelectorAll('.ks-daftar button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.project === String(p.id)); });
  }
  function dari(e) {
    var b = e.target.closest('[data-project]');
    return b && terbaru.find(function (p) { return String(p.id) === b.dataset.project; });
  }
  /* Jeda singkat supaya foto tidak berganti saat kursor hanya lewat */
  var jeda, letak = '';
  $('ksJelajah').addEventListener('pointerover', function (e) { 
    /* Abaikan kursor diam yang hanya terlewati saat halaman bergulir, misalnya karena papan ketik */
    var kini = e.clientX + ',' + e.clientY, diam = kini === letak; letak = kini;
    if (e.pointerType !== 'mouse' || diam) return;
    clearTimeout(jeda); var p = dari(e); if (p) jeda = setTimeout(function () { pilih(p); }, 90);
  });
  ['click', 'focusin'].forEach(function (n) { $('ksJelajah').addEventListener(n, function (e) { pilih(dari(e)); }); });
  pilih(terbaru[0]);

  if (project.length > TERBARU) tabel($('ksTabelProject'), {
    judul: 'Semua project', satuan: 'project', cari: 'Cari judul, spesialisasi, atau lokasi', data: project,
    kolom: [['judul', 'Project'], ['bidang', 'Spesialisasi'], ['kabKota', 'Lokasi'], ['tahun', 'Tahun']],
    utama: function (p) { return '<a href="' + urlProject(p) + '">' + aman(p.judul) + '</a>'; }
  });

  /* ---------- Tabel: cari, saring tahun, urutkan, pindah halaman. Dipakai project dan penghargaan ----------
     o.kolom = [kunci, label]; kolom pertama diisi o.utama(x). o.rinci(x) opsional: isi yang terbuka di bawah baris. */
  function tabel(wadah, o) {
    var PER = 10, s = { hal: 1, urut: 'tahun', turun: true }, tampil = [], idJudul = wadah.id + 'Judul';
    var q = function (x) { return wadah.querySelector(x); };
    wadah.hidden = false;
    wadah.innerHTML = '<h3 id="' + idJudul + '">' + o.judul + '</h3>' +
      (o.data.length > PER ? '<div class="ks-cari"><input type="search" class="form-control" placeholder="' + o.cari + '" aria-label="Cari di tabel ' + o.judul.toLowerCase() + '" autocomplete="off"><select class="form-select" aria-label="Tahun"><option value="">Semua tahun</option>' +
        Object.keys(U.hitung(o.data, function (x) { return x.tahun; })).sort().reverse().map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></div>' : '') +
      '<table class="ks-tabel" aria-labelledby="' + idJudul + '"><thead><tr>' + o.kolom.map(function (c) {
        return '<th scope="col" data-kolom="' + c[0] + '"><button type="button">' + c[1] + ' <i class="bi" aria-hidden="true"></i></button></th>';
      }).join('') + '</tr></thead><tbody></tbody></table>' +
      '<div class="ks-nihil" hidden><p>Tidak ada yang cocok. Coba kata lain atau tahun lain.</p><button type="button" class="btn btn-primary ks-ulang">Tampilkan semua</button></div>' +
      '<div class="ks-kaki"><p class="ks-jumlah" role="status"></p><nav class="ks-halaman" aria-label="Halaman tabel ' + o.judul.toLowerCase() + '"></nav></div>';
    var kotak = q('input'), pilihTahun = q('select');

    function gambarHalaman(jml) {
      function butir(h, isi, label, mati) {
        var kini = h === s.hal && !label;
        return '<li class="page-item' + (kini ? ' active' : '') + (mati ? ' disabled' : '') + '"><button type="button" class="page-link" data-hal="' + h + '" aria-label="' + (label || 'Halaman ' + h) + '"' + (kini ? ' aria-current="page"' : '') + (mati ? ' disabled' : '') + '>' + isi + '</button></li>';
      }
      var isi = '', lalu = 0;
      for (var h = 1; h <= jml; h++) {
        if (h > 1 && h < jml && Math.abs(h - s.hal) > 1) continue;
        if (h - lalu > 1) isi += '<li class="page-item disabled"><span class="page-link">…</span></li>';
        isi += butir(h, angka(h)); lalu = h;
      }
      q('.ks-halaman').innerHTML = jml < 2 ? '' : '<ul class="pagination">' + butir(s.hal - 1, '<i class="bi bi-chevron-left" aria-hidden="true"></i>', 'Halaman sebelumnya', s.hal === 1) + isi + butir(s.hal + 1, '<i class="bi bi-chevron-right" aria-hidden="true"></i>', 'Halaman berikutnya', s.hal === jml) + '</ul>';
    }
    function gambar() {
      var kata = kotak ? kotak.value.toLowerCase().split(/\s+/) : [], tahun = pilihTahun ? pilihTahun.value : '';
      /* Data sudah urut dari yang terbaru; sort menjaga urutan itu untuk nilai yang sama */
      var h = o.data.filter(function (x) {
        var teks = o.kolom.map(function (c) { return x[c[0]]; }).join(' ').toLowerCase();
        return (!tahun || String(x.tahun) === tahun) && kata.every(function (y) { return teks.indexOf(y) >= 0; });
      }).sort(function (a, b) {
        var n = s.urut === 'tahun' ? a.tahun - b.tahun : a[s.urut].localeCompare(b[s.urut], 'id');
        return s.turun ? -n : n;
      });
      var jml = Math.max(1, Math.ceil(h.length / PER));
      s.hal = Math.min(s.hal, jml);
      var mulai = (s.hal - 1) * PER;
      tampil = h.slice(mulai, mulai + PER);
      q('tbody').innerHTML = tampil.map(function (x, i) {
        return '<tr><td>' + (o.rinci ? '<button type="button" class="ks-lihat" aria-expanded="false" data-baris="' + i + '">' + o.utama(x) + '</button>' : o.utama(x)) + '</td>' +
          o.kolom.slice(1).map(function (c) { return '<td>' + aman(x[c[0]]) + '</td>'; }).join('') + '</tr>';
      }).join('');
      wadah.querySelectorAll('th').forEach(function (t) {
        var ya = t.dataset.kolom === s.urut;
        if (ya) t.setAttribute('aria-sort', s.turun ? 'descending' : 'ascending'); else t.removeAttribute('aria-sort');
        t.querySelector('.bi').className = 'bi bi-' + (ya ? (s.turun ? 'arrow-down' : 'arrow-up') : 'arrow-down-up');
      });
      q('.ks-tabel').hidden = !h.length; q('.ks-nihil').hidden = !!h.length;
      q('.ks-jumlah').textContent = !h.length ? '' : jml > 1 ? angka(mulai + 1) + '–' + angka(mulai + tampil.length) + ' dari ' + angka(h.length) + ' ' + o.satuan : angka(h.length) + ' ' + o.satuan;
      gambarHalaman(jml);
    }
    function ulangi() { s.hal = 1; gambar(); }
    function rinci(b) {
      var tr = b.closest('tr'), lama = q('.rinci'), sama = lama && lama.previousElementSibling === tr;
      if (lama) { lama.previousElementSibling.querySelector('.ks-lihat').setAttribute('aria-expanded', 'false'); lama.remove(); }
      if (sama) return;
      tr.insertAdjacentHTML('afterend', '<tr class="rinci"><td colspan="' + o.kolom.length + '"><div class="ks-isi buka"><div>' + o.rinci(tampil[b.dataset.baris]) + '</div></div></td></tr>');
      b.setAttribute('aria-expanded', 'true');
      salinSitasi(tr.nextElementSibling);
    }
    /* onclick, bukan addEventListener: tabel bisa dibangun ulang di wadah yang sama */
    wadah.onclick = function (e) {
      var th = e.target.closest('th'), b = e.target.closest('[data-hal]'), r = e.target.closest('.ks-lihat');
      if (th) {
        s.turun = th.dataset.kolom === s.urut ? !s.turun : th.dataset.kolom === 'tahun';
        s.urut = th.dataset.kolom; ulangi();
      } else if (b) {
        s.hal = Number(b.dataset.hal); gambar();
        q('.ks-halaman [aria-current]').focus({ preventScroll: true });
        /* Baris pertama halaman baru harus terlihat */
        if (q('.ks-tabel').getBoundingClientRect().top < 0) wadah.scrollIntoView();
      } else if (r) rinci(r);
      else if (e.target.closest('.ks-ulang')) { kotak.value = pilihTahun.value = ''; ulangi(); kotak.focus(); }
    };
    if (kotak) { kotak.oninput = ulangi; pilihTahun.onchange = ulangi; }
    gambar();
  }

  /* ---------- Penghargaan dan karya ilmiah ---------- */
  function sitasi(x) { return x.penulis.join(', ') + ' (' + x.tahun + '). ' + x.judul + '. ' + x.terbitan + '.'; }
  var baris = penghargaan.map(function (x) {
    var p = D.project.find(function (y) { return y.id === x.projectId; });
    return { jenis: 'penghargaan', jenisTeks: 'Penghargaan', asal: x.pemberi, tahun: x.tahun, nama: x.judul, dari: 'Penghargaan dari<br>' + aman(x.pemberi), tanda: x.predikat,
      isi: '<div class="ks-isi-tata berfoto"><div><p>' + aman(x.keterangan) + '</p><p>Project yang dinilai:<br><a href="' + urlProject(p) + '">' + aman(p.judul) + '</a></p></div><img src="/' + aman(p.foto) + '" alt="" loading="lazy" width="300" height="200"></div>' };
  }).concat(karya.map(function (x) {
    return { jenis: 'karya', jenisTeks: 'Karya ilmiah', asal: x.terbitan, tahun: x.tahun, nama: x.judul, dari: 'Karya ilmiah di<br>' + aman(x.terbitan), tanda: x.penghargaan,
      isi: '<div class="ks-isi-tata"><div><p>' + aman(x.abstrak) + '</p><dl><dt>Penulis</dt><dd>' + aman(x.penulis.join(', ')) + '</dd><dt>Kata kunci</dt><dd>' + aman(x.kataKunci.join(', ')) + '</dd></dl>' +
        '<button type="button" class="btn btn-outline-light" data-sitasi="' + aman(sitasi(x)) + '"><span>Salin sitasi</span></button> <span class="visually-hidden" role="status"></span></div></div>' };
  })).sort(function (a, b) { return b.tahun - a.tahun; });
  var SARING = [['', 'Semua', baris.length], ['penghargaan', 'Penghargaan', penghargaan.length], ['karya', 'Karya ilmiah', karya.length]];
  $('ksPrestasi').innerHTML = baris.length ? (penghargaan.length && karya.length ? '<div class="ks-saring" role="group" aria-label="Jenis">' + SARING.map(function (x) {
    return '<button type="button" data-jenis="' + x[0] + '" aria-pressed="' + !x[0] + '">' + x[1] + ' ' + angka(x[2]) + '</button>';
  }).join('') + '</div>' : '<div class="mt-4"></div>') + '<div id="ksBaris"></div><div class="ks-lainnya" id="ksTabelPrestasi" hidden></div>'
    : '<p class="pengantar mt-3">Anggota ini belum menambahkan penghargaan atau karya ilmiah.</p>';
  function salinSitasi(di) { di.querySelectorAll('[data-sitasi]').forEach(function (b) { U.pasangSalin(b, b.nextElementSibling, b.dataset.sitasi); }); }
  function buka(b, ya) { b.setAttribute('aria-expanded', ya); $(b.getAttribute('aria-controls')).classList.toggle('buka', ya); }
  /* Tombol jenis berlaku untuk seluruh bagian: lima terbaru dan tabelnya */
  function tampilJenis(jenis) {
    var h = baris.filter(function (x) { return !jenis || x.jenis === jenis; }), banyak = h.length > TERBARU, tag = banyak ? 'h4' : 'h3';
    $('ksPrestasi').querySelectorAll('.ks-saring button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.jenis === jenis); });
    $('ksBaris').innerHTML = (banyak ? '<h3 class="ks-sub">' + TERBARU + ' terbaru</h3>' : '') + '<ul class="ks-baris">' + h.slice(0, TERBARU).map(function (x, i) {
      return '<li data-jenis="' + x.jenis + '"><' + tag + '><button type="button" class="ks-buka" aria-expanded="false" aria-controls="isi' + i + '"><span class="tahun">' + x.tahun + '</span><span class="nama">' + aman(x.nama) +
        (x.tanda ? '<br><span class="ks-predikat">' + aman(x.tanda) + '</span>' : '') + '</span><span class="dari">' + x.dari + '</span><i class="bi bi-plus-lg" aria-hidden="true"></i></button></' + tag + '><div class="ks-isi" id="isi' + i + '"><div>' + x.isi + '</div></div></li>';
    }).join('') + '</ul>';
    salinSitasi($('ksBaris'));
    buka($('ksBaris').querySelector('.ks-buka'), true);
    if (!banyak) { $('ksTabelPrestasi').hidden = true; $('ksTabelPrestasi').innerHTML = ''; return; }
    tabel($('ksTabelPrestasi'), {
      judul: jenis === 'karya' ? 'Semua karya ilmiah' : jenis ? 'Semua penghargaan' : 'Semua penghargaan dan karya ilmiah', satuan: jenis === 'karya' ? 'karya ilmiah' : jenis ? 'penghargaan' : 'data',
      cari: 'Cari judul, pemberi, atau penerbit', data: h,
      kolom: [['nama', 'Judul'], ['jenisTeks', 'Jenis'], ['asal', 'Pemberi/penerbit'], ['tahun', 'Tahun']],
      utama: function (x) { return aman(x.nama) + '<i class="bi bi-chevron-down" aria-hidden="true"></i>'; },
      rinci: function (x) { return (x.tanda ? '<p class="ks-tanda"><span class="ks-predikat">' + aman(x.tanda) + '</span></p>' : '') + x.isi; }
    });
  }
  $('ksPrestasi').addEventListener('click', function (e) {
    var b = e.target.closest('.ks-buka'), j = e.target.closest('[data-jenis]:is(button)');
    if (b) {
      var ya = b.getAttribute('aria-expanded') !== 'true';
      $('ksBaris').querySelectorAll('.ks-buka[aria-expanded=true]').forEach(function (x) { buka(x, false); });
      buka(b, ya);
    } else if (j) tampilJenis(j.dataset.jenis);
  });
  if (baris.length) tampilJenis('');
  /* Angka Penghargaan dan Karya ilmiah di kartu langsung menyaring daftarnya */
  $('ksKartu').addEventListener('click', function (e) {
    var a = e.target.closest('[data-ke]'), b = a && $('ksPrestasi').querySelector('.ks-saring [data-jenis=' + a.dataset.ke + ']');
    if (b) b.click();
  });
  if (location.hash && $(location.hash.slice(1))) $(location.hash.slice(1)).scrollIntoView();
})();
