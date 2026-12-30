/* Dipakai di semua halaman: header, pembantu data, isian formulir, animasi gulir. */
(function () {
  'use strict';
  var D = window.INKINDO_DATA;
  var angka = new Intl.NumberFormat('id-ID');
  var kepala = document.getElementById('kepala');

  /* Alamat berkas di data ditulis tanpa garis miring depan; dibuat absolut supaya benar juga di /direktori/detail/12 */
  (function absolut(x) {
    Object.keys(x).forEach(function (n) {
      if (typeof x[n] === 'string') { if (x[n].indexOf('assets/') === 0) x[n] = '/' + x[n]; }
      else if (x[n] && typeof x[n] === 'object') absolut(x[n]);
    });
  })(D);

  /* Bilah logo per cincin, dari dalam ke luar. Dipakai untuk penanda kualifikasi dan hiasan ajakan. */
  var BILAH = [
    [['t', '306,460 463,331 408,460'], ['b', '465,296 605,459 468,405'], ['b', '520,461 624,461 467,588'], ['b', '322,463 466,514 465,622']],
    [['t', '157,461 461,164 261,461'], ['b', '467,153 766,458 466,258'], ['b', '663,461 769,461 470,750'], ['b', '177,464 466,660 466,769']],
    [['t', '2,461 459,9 115,461'], ['b', '467,1 921,457 467,103'], ['b', '818,461 924,461 471,911'], ['b', '6,466 465,807 466,915']]
  ];

  function aman(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Kecil = 1 cincin, Menengah = 2, Besar = 3 */
  function cincin(kualifikasi, ukuran) {
    var n = D.kualifikasi.indexOf(kualifikasi) + 1;
    return '<svg class="cincin" width="' + ukuran + '" height="' + ukuran + '" viewBox="0 0 926 916" aria-hidden="true">' +
      BILAH.map(function (r, i) {
        return '<g' + (i < n ? '' : ' class="redup"') + '>' + r.map(function (b) {
          return '<polygon points="' + b[1] + '" fill="' + (b[0] === 't' ? '#57C5D0' : '#0072BC') + '"/>';
        }).join('') + '</g>';
      }).join('') + '</svg>';
  }

  function tanggal(iso) {
    var p = iso.split('-');
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(+p[0], p[1] - 1, +p[2]));
  }

  function hitung(daftar, ambil) {
    var h = {};
    daftar.forEach(function (x) { [].concat(ambil(x)).forEach(function (k) { h[k] = (h[k] || 0) + 1; }); });
    return h;
  }

  /* Animasi bertahap: elemen [data-u] yang masuk layar bersamaan muncul berurutan. */
  function amati() {
    var el = document.querySelectorAll('[data-u]');
    if (!('IntersectionObserver' in window)) {
      el.forEach(function (e) { e.classList.add('tampak'); });
      return;
    }
    var io = new IntersectionObserver(function (masuk) {
      masuk.filter(function (m) { return m.isIntersecting; }).forEach(function (m, i) {
        m.target.style.setProperty('--tunda', i * 95 + 'ms');
        m.target.classList.add('tampak');
        io.unobserve(m.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    el.forEach(function (e) { io.observe(e); });
  }

  /* Gelombang titik cahaya di bawah kotak pencarian dan di footer tema SIMPRO */
  function gelombang(kanvas) {
    var g = kanvas.getContext('2d'), lebarLama = 0;
    function gambar() {
      var L = kanvas.clientWidth, T = kanvas.clientHeight, r = Math.min(window.devicePixelRatio || 1, 2);
      if (!L || L === lebarLama) return;
      lebarLama = L; kanvas.width = L * r; kanvas.height = T * r;
      g.setTransform(r, 0, 0, r, 0, 0); g.globalCompositeOperation = 'lighter';
      var baris = 26, jarak = Math.max(5, L / 190), n = Math.ceil(L / jarak) + 1;
      /* Tinggi permukaan: naik di kedua tepi, turun di tengah */
      function y(x, d) {
        var u = x / L * 2 - 1;
        return T * (.42 - .26 * u * u + .1 * Math.sin(u * 5 + d * 3.2) + d * (.5 + .12 * Math.sin(u * 7 - d * 4)));
      }
      for (var b = 0; b < baris; b++) {
        var d = b / (baris - 1);
        for (var i = 0; i < n; i++) {
          var x = i * jarak + (b % 2) * jarak / 2, puncak = .5 + .5 * Math.sin(x / L * 13 + d * 6);
          g.fillStyle = 'rgba(' + (30 + 90 * puncak | 0) + ',' + (140 + 80 * puncak | 0) + ',255,' + ((1 - d * .75) * (.25 + .65 * puncak)).toFixed(2) + ')';
          g.beginPath(); g.arc(x, y(x, d), .55 + d * .7 + puncak * .35, 0, 6.3); g.fill();
        }
      }
      [0, .3].forEach(function (d) {
        var w = g.createLinearGradient(0, 0, L, 0);
        w.addColorStop(0, 'rgba(60,190,255,.95)'); w.addColorStop(.5, 'rgba(20,110,230,.25)'); w.addColorStop(1, 'rgba(60,190,255,.95)');
        g.strokeStyle = w; g.lineWidth = d ? 1 : 1.6; g.shadowColor = '#19a0ff'; g.shadowBlur = 14 * r;
        g.beginPath(); for (var x = 0; x <= L; x += 6) g.lineTo(x, y(x, d)); g.stroke();
      });
      g.shadowBlur = 0;
    }
    gambar(); window.addEventListener('resize', gambar);
  }
  document.querySelectorAll('.hero-gelombang').forEach(gelombang);

  /* Tandai menu halaman ini; halaman turunan menyebut induknya lewat data-menu-aktif di <body> */
  var berkas = document.body.dataset.menuAktif || location.pathname.replace(/\/+$/, '');
  document.querySelectorAll('[data-menu] a').forEach(function (a) {
    if (a.getAttribute('href') === berkas) a.setAttribute('aria-current', 'page');
  });

  /* Halaman Peta tidak memakai header */
  function saatGulir() { if (kepala) kepala.classList.toggle('ringkas', window.scrollY > 40); }
  window.addEventListener('scroll', saatGulir, { passive: true });
  saatGulir();

  /* Logo besar pada bagian ajakan, bila ada di halaman */
  var logoAjakan = document.getElementById('logoAjakan'), urutan = 0;
  if (logoAjakan) logoAjakan.innerHTML = BILAH.map(function (r) {
    return r.map(function (b) { return '<polygon style="--n:' + urutan++ + '" points="' + b[1] + '" fill="' + (b[0] === 't' ? '#57C5D0' : '#005A96') + '"/>'; }).join('');
  }).join('');

  /* Tombol salin alamat halaman, atau teksSalin bila diisi: isi tombol harus punya <span>; info = elemen role="status" */
  function pasangSalin(tombol, info, teksSalin) {
    var label = tombol.querySelector('span'), asal = label.textContent;
    function kabar(teks) { label.textContent = info.textContent = teks; setTimeout(function () { label.textContent = asal; }, 3000); }
    function gagal() { kabar(teksSalin ? 'Browser menolak menyalin' : 'Salin dari bilah alamat browser'); }
    tombol.addEventListener('click', function () {
      if (!navigator.clipboard) return gagal();
      navigator.clipboard.writeText(teksSalin || location.href).then(function () { kabar(teksSalin ? 'Sudah disalin' : 'Tautan disalin'); }, gagal);
    });
  }

  /* ---------- Isian formulir: pesan kesalahan ada di elemen #salah-<nama> ---------- */
  var SUREL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function kabarSalah(form, nama, teks) {
    var p = form.querySelector('#salah-' + nama);
    p.textContent = teks; p.hidden = !teks;
    form.querySelectorAll('[name="' + nama + '"]').forEach(function (e) { if (teks) e.setAttribute('aria-invalid', 'true'); else e.removeAttribute('aria-invalid'); });
    return !teks;
  }

  /* ---------- Berita dan agenda ---------- */
  function metaBerita(b) { return '<p class="berita-meta"><b>' + aman(b.kategori) + '</b><time datetime="' + b.tanggal + '">' + tanggal(b.tanggal) + '</time></p>'; }
  function waktuAgenda(a) {
    var p = a.mulai.split('-'), q = a.selesai.split('-');
    function tulis(x, o) { return new Intl.DateTimeFormat('id-ID', o).format(new Date(+x[0], x[1] - 1, +x[2])); }
    var penuh = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return { hari: +p[2], bulan: tulis(p, { month: 'short' }), jam: a.jam[0] + '\u2013' + a.jam[1] + ' WIB',
      teks: a.mulai === a.selesai ? tulis(p, penuh) : tulis(p, { weekday: 'long', day: 'numeric', month: 'long' }) + ' sampai ' + tulis(q, penuh) };
  }
  /* Simpan agenda sebagai berkas kalender (.ics); acara beberapa hari berulang tiap hari pada jam yang sama */
  function simpanKalender(a) {
    function utc(tgl, jam) { return new Date(tgl + 'T' + jam.replace('.', ':') + ':00+07:00').toISOString().replace(/[-:]|\.\d+/g, ''); }
    function teks(s) { return s.replace(/([\\;,])/g, '\\$1'); }
    var hari = Math.round((new Date(a.selesai) - new Date(a.mulai)) / 864e5) + 1;
    var isi = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//INKINDO Jawa Tengah//Prototipe//ID', 'BEGIN:VEVENT', 'UID:agenda-' + a.id + '-' + a.mulai + '@inkindo-jateng.example',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + utc(a.mulai, a.jam[0]), 'DTEND:' + utc(a.mulai, a.jam[1])]
      .concat(hari > 1 ? 'RRULE:FREQ=DAILY;COUNT=' + hari : [], 'SUMMARY:' + teks(a.judul), 'LOCATION:' + teks(a.tempat), 'END:VEVENT', 'END:VCALENDAR', '').join('\r\n');
    var t = document.createElement('a');
    t.href = URL.createObjectURL(new Blob([isi], { type: 'text/calendar' })); t.download = 'agenda-' + a.mulai + '.ics';
    document.body.appendChild(t); t.click(); t.remove(); setTimeout(function () { URL.revokeObjectURL(t.href); }, 5000);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-kalender]'); if (!b) return;
    simpanKalender(D.agenda.find(function (a) { return String(a.id) === b.dataset.kalender; }));
  });

  /* Logo dummy dipakai sampai anggota punya logo sendiri: isi "logo": "assets/img/logo-anggota/nama-file.svg" pada datanya */
  var JML_DUMMY = 8;
  function logoAnggota(k) { return k.logo || '/assets/img/logo-anggota/dummy-' + (k.id % JML_DUMMY + 1) + '.svg'; }

  window.INKINDO = { logoAnggota: logoAnggota, SUREL: SUREL, kabarSalah: kabarSalah, pasangSalin: pasangSalin, metaBerita: metaBerita, waktuAgenda: waktuAgenda, aman: aman, cincin: cincin, tanggal: tanggal, hitung: hitung, amati: amati, BILAH: BILAH, angka: function (n) { return angka.format(n); } };
})();
