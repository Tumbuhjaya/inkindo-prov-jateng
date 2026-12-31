-- Migration untuk membuat tabel sbu, izin, poll_izin, perpanjangan_izin

-- Master SBU
CREATE TABLE sbu (
  id INT PRIMARY KEY AUTO_INCREMENT,
  kode_sbu VARCHAR(50) NOT NULL,
  sbu VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  UNIQUE KEY unique_kode_sbu (kode_sbu)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Izin milik anggota
CREATE TABLE izin (
  id INT PRIMARY KEY AUTO_INCREMENT,
  anggota_id INT NOT NULL,
  no_urut_nasional VARCHAR(100) DEFAULT NULL,
  jenis_usaha VARCHAR(150) DEFAULT NULL,
  sifat VARCHAR(100) DEFAULT NULL,
  kbli_inputan TEXT DEFAULT NULL,
  bentuk_bu VARCHAR(100) DEFAULT NULL,
  pelaksana_sertifikat VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  FOREIGN KEY (anggota_id) REFERENCES anggota(id) ON DELETE CASCADE,
  INDEX idx_anggota_id (anggota_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pivot izin <-> sbu
CREATE TABLE poll_izin (
  id INT PRIMARY KEY AUTO_INCREMENT,
  izin_id INT NOT NULL,
  sbu_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  FOREIGN KEY (izin_id) REFERENCES izin(id) ON DELETE CASCADE,
  FOREIGN KEY (sbu_id) REFERENCES sbu(id) ON DELETE CASCADE,
  INDEX idx_izin_id (izin_id),
  INDEX idx_sbu_id (sbu_id),
  UNIQUE KEY unique_izin_sbu (izin_id, sbu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Riwayat perpanjangan izin
CREATE TABLE perpanjangan_izin (
  id INT PRIMARY KEY AUTO_INCREMENT,
  izin_id INT NOT NULL,
  tgl_ditetapkan DATE DEFAULT NULL,
  tgl_masa_berlaku DATE DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  FOREIGN KEY (izin_id) REFERENCES izin(id) ON DELETE CASCADE,
  INDEX idx_izin_id (izin_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
