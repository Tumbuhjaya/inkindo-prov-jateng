var express = require('express');
var router = express.Router();
var sql_enak = require('../database/mysql_enak.js').connection;

// Urutan tampil dan nama kualifikasi; kodenya sama dengan master_retribusi di backoffice
var KUALIFIKASI = [['K', 'Kecil'], ['M', 'Menengah'], ['B', 'Besar']];
var rupiah = new Intl.NumberFormat('id-ID');

//start-------------------------------------
router.get('/', async function(req, res) {
  let tarif = [], rekap = [];
  try {
    // Rumus sama dengan /anggota/statistics: target = semua tagihan, realisasi = status 1, sisanya tunggakan
    const hasil = await sql_enak.raw(`
      select p.tahun, a.kualifikasi,
        sum(p.retribusi) as target,
        sum(case when p.status = 1 then p.retribusi else 0 end) as realisasi
      from pembayaran p
      join anggota a on a.id = p.anggota_id
      where p.deleted_at is null and a.deleted_at is null and p.tahun is not null
      group by p.tahun, a.kualifikasi
      order by p.tahun`);
    rekap = hasil[0].map(function (x) {
      return { tahun: Number(x.tahun), kualifikasi: x.kualifikasi, target: Number(x.target) || 0, realisasi: Number(x.realisasi) || 0 };
    });
  } catch (err) {
    console.error('Gagal mengambil rekap iuran:', err);
  }
  try {
    const data = await sql_enak('master_retribusi').whereNull('deleted_at').select('kualifikasi', 'nominal');
    tarif = KUALIFIKASI.map(function (k) {
      const baris = data.find(function (d) { return d.kualifikasi === k[0]; });
      return baris && { nama: k[1], nominal: rupiah.format(baris.nominal) };
    }).filter(Boolean);
  } catch (err) {
    // Halaman tetap tampil dengan ajakan menghubungi sekretariat
    console.error('Gagal mengambil tarif iuran:', err);
  }
  res.render('content/statistik', {
    tarif: tarif,
    adaRekap: rekap.length > 0,
    // "<" di-escape supaya aman ditulis di dalam <script>
    rekapJson: JSON.stringify(rekap).replace(/</g, '\\u003c')
  });
});
module.exports = router;
