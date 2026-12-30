/* Dipakai di semua halaman: header, pembantu data, isian formulir, animasi gulir. */
(function () {
  'use strict';
  var D = window.INKINDO_DATA;
  var angka = new Intl.NumberFormat('id-ID');
  var kepala = document.getElementById('kepala');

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

  /* Tandai menu halaman ini. Di Express, ganti dengan variabel template. */
  var berkas = document.body.dataset.menuAktif || location.pathname.split('/').pop() || 'index.html';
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

  window.INKINDO = { SUREL: SUREL, kabarSalah: kabarSalah, pasangSalin: pasangSalin, metaBerita: metaBerita, waktuAgenda: waktuAgenda, aman: aman, cincin: cincin, tanggal: tanggal, hitung: hitung, amati: amati, BILAH: BILAH, angka: function (n) { return angka.format(n); } };
})();
