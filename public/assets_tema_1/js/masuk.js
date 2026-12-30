(function () {
  'use strict';
  var U = window.INKINDO, $ = function (id) { return document.getElementById(id); };
  var masuk = $('msForm'), lupa = $('msLupa');

  function salahEmail(v) { return !v ? 'Tulis email akun Anda.' : U.SUREL.test(v) ? '' : 'Alamat email belum lengkap. Contoh: nama@perusahaan.com'; }
  var ATURAN = {
    email: function () { return salahEmail($('email').value.trim()); },
    sandi: function () { return $('sandi').value ? '' : 'Tulis kata sandi Anda.'; },
    emailLupa: function () { return salahEmail($('emailLupa').value.trim()); }
  };
  function kirim(form, nama, kabar, teks) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var keliru = nama.filter(function (n) { return !U.kabarSalah(form, n, ATURAN[n]()); });
      $(kabar).hidden = !!keliru.length;
      if (keliru.length) { $(keliru[0]).focus(); return; }
      $(kabar).textContent = teks; $('sandi').value = '';
    });
    form.addEventListener('input', function (e) {
      $(kabar).hidden = true;
      if (e.target.getAttribute('aria-invalid')) U.kabarSalah(form, e.target.name, ATURAN[e.target.name]());
    });
  }
  kirim(masuk, ['email', 'sandi'], 'msKabar', 'Akun anggota belum aktif di prototipe ini. Email dan kata sandi Anda tidak dikirim atau disimpan.');
  kirim(lupa, ['emailLupa'], 'msKabarLupa', 'Pengiriman email belum aktif di prototipe ini, jadi tautannya tidak terkirim.');

  $('msLihat').addEventListener('click', function () {
    var lihat = $('sandi').type === 'password';
    $('sandi').type = lihat ? 'text' : 'password';
    this.textContent = lihat ? 'Sembunyikan' : 'Tampilkan'; this.setAttribute('aria-pressed', lihat);
  });

  /* masuk.html#lupa membuka formulir lupa kata sandi */
  function pilih(pindah) {
    var l = location.hash === '#lupa';
    masuk.hidden = l; lupa.hidden = !l;
    document.title = (l ? 'Lupa kata sandi' : 'Masuk anggota') + ' | SIMPRO INKINDO Jawa Tengah';
    if (l && !$('emailLupa').value) $('emailLupa').value = $('email').value;
    if (pindah) $(l ? 'emailLupa' : 'email').focus();
  }
  window.addEventListener('hashchange', function () { pilih(true); });
  pilih(false); U.amati();
})();
