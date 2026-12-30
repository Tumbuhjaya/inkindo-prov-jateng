/* DATA CONTOH: persen iuran yang sudah dibayar tiap anggota per tahun. Semua angkanya rekaan; ganti dengan catatan bendahara.
   Satu baris = satu anggota: nomor id di inkindo-data.js, lalu persen terbayar urut sesuai "tahun".
   100 = lunas, 1 sampai 99 = baru sebagian, 0 = belum bayar, null = belum menjadi anggota (tidak ikut dihitung).
   Kepatuhan wilayah dan grafik di iuran.html dihitung sendiri dari daftar ini. */
window.INKINDO_KEPATUHAN = {
  tahun: [2020, 2021, 2022, 2023, 2024, 2025, 2026],
  anggota: {
    1: [100, 100, 100, 100, 100, 100, 75], /* PT Contoh Reka Griya Semarang */
    2: [50, 100, 75, 100, 50, 75, 25], /* PT Contoh Bina Tirta Nusantara */
    3: [100, 75, 100, 100, 75, 100, 100], /* CV Contoh Karsa Bangun */
    4: [100, 75, 75, 75, 100, 50, 50], /* PT Contoh Daya Elektrika */
    5: [0, 25, 0, 0, 0, 25, 25], /* PT Contoh Manajemen Prima */
    6: [100, 100, 100, 100, 100, 75, 75], /* CV Contoh Ruang Kota */
    7: [50, 50, 75, 50, 100, 75, 50], /* PT Contoh Lestari Lingkungan */
    8: [75, 100, 100, 100, 100, 100, 100], /* PT Contoh Arsita Surakarta */
    9: [25, 50, 50, 100, 50, 50, 75], /* CV Contoh Pilar Bengawan */
    10: [50, 50, 75, 75, 75, 75, 50], /* PT Contoh Cipta Wilayah */
    11: [25, 0, 50, 25, 0, 25, 25], /* CV Contoh Sinar Mekatronik */
    12: [100, 75, 50, 75, 50, 75, 75], /* PT Contoh Marga Serayu */
    13: [75, 100, 100, 100, 100, 100, 100], /* CV Contoh Griya Satria */
    14: [50, 50, 50, 100, 100, 50, 75], /* CV Contoh Hijau Slamet */
    15: [50, 25, 50, 50, 50, 50, 0], /* PT Contoh Segara Cilacap */
    16: [100, 100, 100, 100, 100, 100, 100], /* CV Contoh Tata Muria */
    17: [25, 100, 75, 75, 100, 50, 75], /* PT Contoh Energi Muria */
    18: [50, 50, 100, 50, 100, 100, 50], /* CV Contoh Ukir Bangun */
    19: [75, 50, 50, 50, 50, 50, 25], /* CV Contoh Mina Tani Teknik */
    20: [100, 100, 100, 75, 75, 75, 100], /* PT Contoh Merapi Rekayasa */
    21: [50, 50, 50, 100, 75, 75, 75], /* CV Contoh Candi Karya */
    22: [100, 100, 100, 75, 100, 75, 75], /* PT Contoh Tidar Konsultama */
    23: [25, 50, 50, 50, 0, 0, 25], /* CV Contoh Dieng Raya */
    24: [50, 100, 75, 75, 100, 50, 75], /* CV Contoh Pesisir Utama */
    25: [50, 50, 50, 25, 75, 50, 75], /* PT Contoh Bahari Tegal */
    26: [100, 25, 100, 100, 75, 75, 75], /* CV Contoh Poci Arsitek */
    27: [25, 25, 0, 25, 50, 0, 25], /* CV Contoh Brebes Teknika */
    28: [100, 75, 75, 100, 100, 100, 100], /* PT Contoh Salatiga Cipta */
    29: [75, 75, 25, 25, 100, 50, 25], /* CV Contoh Ungaran Desain */
    30: [25, 50, 50, 50, 0, 25, 50], /* CV Contoh Kendal Industri */
    31: [75, 75, 50, 50, 25, 100, 50], /* CV Contoh Demak Lestari */
    32: [100, 75, 100, 100, 100, 100, 75], /* CV Contoh Lawu Hijau */
    33: [25, 25, 0, 25, 25, 50, 25], /* CV Contoh Grobogan Sarana */
    34: [0, 25, 25, 50, 50, 25, 0], /* PT Contoh Kedu Mandiri */
    35: [75, 50, 100, 100, 75, 50, 50], /* CV Contoh Bagelen Karya */
    36: [100, 100, 100, 100, 100, 100, 100] /* PT Contoh Solo Baru Struktur */
  }
};
