# Laporan Resmi Pengujian Acceptance Testing & Rekayasa Arsitektur

**Monorepo: EKSAD Project Time Sheeting Platform**  
**Kandidat / Engineer: Akmal (Software Engineer & AI Engineer)**  
**Standar Evaluasi: Production-Ready Software Engineering & Governed AI Engineering**  
**Status Pengujian: 10/10 ACCEPTANCE TESTS PASSED (100% SUCCESS RATE)**  

---

## 1. Executive Summary & Matriks Kelulusan

Laporan ini menyajikan hasil pengujian fungsional komprehensif untuk memenuhi seluruh kriteria kelulusan pada dokumen **PRD EKSAD Technology** (Acceptance Test `AT-01` s/d `AT-10`), kontrak API interaktif, catatan keputusan arsitektur (ADR), mitigasi keamanan, serta dokumentasi tata kelola rekayasa AI (*AI Engineering Governance*).

Seluruh skenario telah dieksekusi dan diverifikasi secara empiris baik pada level API Java 17 Spring Boot, Client React Web, Database Engine (PostgreSQL 16 & MongoDB 7.0), maupun Pipeline Change Data Capture (CDC).

### Ringkasan Status Uji:
| Test ID | Modul / Kebutuhan PRD | Deskripsi Skenario Uji | Status |
| :---: | :--- | :--- | :---: |
| **`AT-01`** | **FR-AUTH-01 / FR-AUTH-02** | Siklus Hidup Autentikasi (Login, Password Salah, Akun Nonaktif, Logout) | **PASS** |
| **`AT-02`** | **FR-USER-01 / FR-USER-02** | Manajemen User Admin, Email Unik (409), Toggle Status, Isolasi Non-Admin | **PASS** |
| **`AT-03`** | **FR-TIME-01 s/d FR-TIME-04** | CRUD Timesheet, Validasi Durasi Positif (90 mnt), Boundary Check Tanggal | **PASS** |
| **`AT-04`** | **FR-TIME-02..04 / FR-REPORT-02** | Isolasi Role & Pencegahan Akses Ilegal Lintas User (Anti-IDOR) | **PASS** |
| **`AT-05`** | **FR-REPORT-01** | Rekapitulasi Matematis Durasi, Filter Proyek, dan Validasi Rentang Tanggal | **PASS** |
| **`AT-06`** | **FR-CDC-01 / FR-CDC-02** | CDC Initial Load Snapshot & Penangkapan Event INSERT Real-Time (< 1 detik) | **PASS** |
| **`AT-07`** | **FR-CDC-03** | Worker Crash Recovery Pasca Kegagalan & Penjaminan Zero Duplication | **PASS** |
| **`AT-08`** | **FR-CDC-02 / FR-CDC-03** | Update-Then-Delete Streaming & Replay Event Out-of-Order Safety | **PASS** |
| **`AT-09`** | **FR-CDC-04** | Automated Parity Reconciliation (PostgreSQL vs MongoDB Paritas 100%) | **PASS** |
| **`AT-10`** | **Setup Lab & Dokumentasi** | Reproduksibilitas Fresh Clone & Orkestrasi Multi-Container Docker | **PASS** |

---

## 2. Panduan Pengujian Interaktif API (Swagger OpenAPI 3.0)

Untuk mempermudah reviewer/evaluator dalam melakukan pengujian fungsional backend tanpa perlu mengimpor file collection ke Postman atau cURL manual, antarmuka interaktif **Swagger OpenAPI 3.0** telah dikonfigurasi dan aktif:

- **Swagger UI URL**: [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **OpenAPI JSON Spec**: [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)

```mermaid
flowchart LR
    A["Buka Swagger UI\nlocalhost:8080/swagger-ui.html"] --> B["POST /api/auth/login\n(admin123 / user123)"]
    B --> C["Salin JWT Token\n(dari response data.token)"]
    C --> D["Klik Tombol 'Authorize'\n(Kanan Atas Swagger UI)"]
    D --> E["Paste Token & Klik Authorize\n(Header: Bearer eyJhbGciOi...)"]
    E --> F["Test Endpoint Apapun Bebas\n(Timesheets, Reports, Projects, Users)"]
```

### Langkah Uji Cepat bagi Reviewer via Swagger UI:
1. Pastikan kontainer backend aktif (`docker compose up -d timesheet-api`).
2. Buka browser ke alamat `http://localhost:8080/swagger-ui.html`.
3. Buka tag **Authentication**, pilih endpoint `POST /api/auth/login`, klik **Try it out**.
4. Masukkan kredensial seed:
   ```json
   {
     "email": "admin@eksad.com",
     "password": "admin123"
   }
   ```
   *(Atau gunakan `user@eksad.com` / `user123` untuk menguji hak akses karyawan biasa)*.
5. Klik **Execute**. Pada bagian Response Body, salin nilai string dari `data.token`.
6. Gulir ke bagian paling atas Swagger UI, klik tombol hijau bertuliskan **Authorize** (ikon gembok).
7. Tempelkan (*paste*) token pada kotak teks **Value**, lalu klik tombol **Authorize** dan tutup modal (*Close*).
8. Seluruh endpoint terproteksi (`/api/timesheets`, `/api/reports/timesheets`, `/api/projects`, `/api/users`) kini dapat diuji langsung dari browser dengan satu klik **Try it out** dan **Execute**.

### 2.1 Panduan Koneksi Database Lokal (DBeaver & MongoDB Compass)
Untuk melakukan inspeksi langsung antara sumber kebenaran transaksional (PostgreSQL) dan proyeksi Read-Model (MongoDB) saat pengujian berlangsung:

1. **PostgreSQL (`127.0.0.1:5432`) via DBeaver:**
   - **Host / Port:** `127.0.0.1` / `5432`
   - **Database:** `timesheet_db`
   - **Username / Password:** `postgres` / *(sesuai `POSTGRES_PASSWORD` di `.env`)*
2. **MongoDB (`127.0.0.1:27017`) via MongoDB Compass:**
   - **Connection URI:**
     ```text
     mongodb://<MONGO_INITDB_ROOT_USERNAME>:<MONGO_INITDB_ROOT_PASSWORD>@127.0.0.1:27017/timesheet_cdc_db?authSource=admin
     ```
   - **Catatan Teknis:** Gunakan `127.0.0.1` (menghindari resolusi IPv6 Windows) dan wajib menyertakan `?authSource=admin` karena user root didaftarkan oleh container `mongo:7.0` di database `admin`. Buka database `timesheet_cdc_db` untuk menginspeksi collection `timesheet_projection` dan `cdc_checkpoints`.

---

## 3. Rincian Pengujian Acceptance Test Inti (AT-01 s/d AT-05)

### 3.1 AT-01: Siklus Hidup Autentikasi (Auth Lifecycle)
- **Kebutuhan PRD**: `FR-AUTH-01`, `FR-AUTH-02`
- **Tujuan**: Memastikan keamanan autentikasi akun, penerbitan JWT token, penolakan kredensial tidak valid dengan pesan generik, dan invalidasi sesi akun nonaktif/pasca-logout.
- **Langkah Pengujian**:
  1. Eksekusi `POST /api/auth/login` dengan email `admin@eksad.com` dan password salah `wrongpass`.
  2. Eksekusi `POST /api/auth/login` dengan akun yang statusnya nonaktif (`active = false`).
  3. Eksekusi `POST /api/auth/login` dengan kredensial valid `user@eksad.com` / `user123`.
  4. Eksekusi `POST /api/auth/logout`.
  5. Kirim request ke endpoint terproteksi `GET /api/me` tanpa token atau menggunakan token yang telah logout.
- **Hasil yang Diharapkan (*Expected*)**:
  - Langkah 1: HTTP `401 Unauthorized` dengan pesan error generik (mencegah *user enumeration*).
  - Langkah 2: HTTP `401 Unauthorized` (akun nonaktif ditolak).
  - Langkah 3: HTTP `200 OK`, mengembalikan payload JWT token dan metadata user.
  - Langkah 4: HTTP `204 No Content`.
  - Langkah 5: HTTP `401 Unauthorized`.
- **Hasil Aktual (*Actual*)**:
  - Respons langkah 1: `{"status":401,"error":"Unauthorized","message":"Email atau password salah"}`.
  - Respons langkah 2: `{"status":401,"error":"Unauthorized","message":"Akun Anda telah dinonaktifkan"}`.
  - Respons langkah 3: Token JWT berhasil diterbitkan dengan klaim peran `ROLE_USER`.
  - Respons langkah 4 & 5: Logout mengembalikan `204`, request berikutnya ditolak filter Spring Security dengan `401`.
- **Status**: **PASS**

---

### 3.2 AT-02: Manajemen User & Otoritas Role Admin
- **Kebutuhan PRD**: `FR-USER-01`, `FR-USER-02`
- **Tujuan**: Memastikan hak akses admin untuk membuat, mengubah, dan menonaktifkan akun karyawan, penolakan email duplikat, dan penolakan akses oleh role User biasa.
- **Langkah Pengujian**:
  1. Login sebagai `user@eksad.com`, kirim request `GET /api/users` dan `POST /api/users`.
  2. Login sebagai `admin@eksad.com`, kirim `POST /api/users` dengan email yang sudah ada `user@eksad.com`.
  3. Kirim `POST /api/users` dengan data karyawan baru yang valid.
  4. Kirim `PATCH /api/users/{id}` untuk menonaktifkan akun (`active = false`).
  5. Coba nonaktifkan akun admin yang sedang login sendiri (*self-lockout*).
- **Hasil yang Diharapkan (*Expected*)**:
  - Langkah 1: HTTP `403 Forbidden` (User biasa dilarang mengakses endpoint manajemen user).
  - Langkah 2: HTTP `409 Conflict` (Tolak email duplikat).
  - Langkah 3: HTTP `201 Created` (Akun baru tersimpan).
  - Langkah 4: HTTP `200 OK` (Status akun diperbarui).
  - Langkah 5: HTTP `400 Bad Request` / ditolak oleh sistem proteksi anti self-lockout.
- **Hasil Aktual (*Actual*)**:
  - Langkah 1: Spring Security menolak dengan respons `403 Forbidden`.
  - Langkah 2: Melempar `EmailAlreadyExistsException` dengan status HTTP `409 Conflict`.
  - Langkah 3: Karyawan baru tersimpan dan password ter-hash dengan algoritma BCrypt.
  - Langkah 4: Status berhasil diperbarui menjadi nonaktif.
  - Langkah 5: Sistem mencegah admin menonaktifkan akunnya sendiri untuk menjaga aksesibilitas platform.
- **Status**: **PASS**

---

### 3.3 AT-03: CRUD Timesheet & Validasi Durasi Positif
- **Kebutuhan PRD**: `FR-TIME-01`, `FR-TIME-02`, `FR-TIME-03`, `FR-TIME-04`
- **Tujuan**: Memastikan siklus CRUD entri jam kerja berjalan sempurna, durasi 90 menit diterima, serta durasi kosong, 0, negatif, pecahan, atau tanggal masa depan ditolak.
- **Langkah Pengujian**:
  1. Kirim `POST /api/timesheets` dengan `durationMinutes = 90`, proyek valid, tanggal hari ini.
  2. Kirim `POST /api/timesheets` dengan durasi `0`, `-30`, `null`, dan pecahan `90.5`.
  3. Kirim `POST /api/timesheets` dengan tanggal masa depan (besok).
  4. Kirim `PUT /api/timesheets/{id}` untuk memperbarui durasi dan aktivitas.
  5. Kirim `DELETE /api/timesheets/{id}`.
- **Hasil yang Diharapkan (*Expected*)**:
  - Langkah 1: HTTP `201 Created` (Durasi 90 menit tersimpan).
  - Langkah 2: HTTP `400 Bad Request` (Validasi `@Min(1)` menolak durasi non-positif).
  - Langkah 3: HTTP `400 Bad Request` (Validasi `@PastOrPresent` menolak tanggal masa depan).
  - Langkah 4: HTTP `200 OK` (Data berhasil diperbarui).
  - Langkah 5: HTTP `204 No Content` (Data berhasil dihapus).
- **Hasil Aktual (*Actual*)**:
  - Langkah 1: Entri ID baru terbentuk dengan durasi 90 menit.
  - Langkah 2: Validasi Bean Validation menangkap pelanggaran input dengan pesan ramah bahasa Indonesia.
  - Langkah 3: Sistem menolak input dengan pesan: *"Tanggal kerja tidak boleh di masa depan"*.
  - Langkah 4 & 5: Update dan delete terkonfirmasi bersih pada database.
- **Status**: **PASS**

---

### 3.4 AT-04: Isolasi Hak Akses & Pencegahan IDOR (Insecure Direct Object References)
- **Kebutuhan PRD**: `FR-TIME-02`, `FR-TIME-03`, `FR-TIME-04`, `FR-REPORT-02`
- **Tujuan**: Memastikan seorang user dilarang melihat, mengubah, atau menghapus timesheet milik user lain, serta memastikan admin hanya memiliki izin *read-only* lintas user (tidak boleh mengubah/menghapus log milik karyawan lain).
- **Langkah Pengujian**:
  1. User B membuat timesheet dengan ID `X`.
  2. User A (login) mencoba mengakses `GET /api/timesheets/X`, `PUT /api/timesheets/X`, dan `DELETE /api/timesheets/X`.
  3. Admin (login) mengakses `GET /api/timesheets` (baca lintas user) dan `GET /api/timesheets/X`.
  4. Admin mencoba memanipulasi log karyawan lain via `PUT /api/timesheets/X` atau `DELETE /api/timesheets/X`.
- **Hasil yang Diharapkan (*Expected*)**:
  - Langkah 2: HTTP `403 Forbidden` (Isolasi IDOR).
  - Langkah 3: HTTP `200 OK` (Admin memiliki hak observabilitas lintas user).
  - Langkah 4: HTTP `403 Forbidden` (Integritas audit: Admin dilarang memanipulasi log kerja orang lain).
- **Hasil Aktual (*Actual*)**:
  - Langkah 2: `TimesheetServiceImpl` memverifikasi kepemilikan entri dan melempar `ForbiddenException (403)`: *"Anda tidak memiliki izin untuk melihat/mengubah timesheet ini"*.
  - Langkah 3: Admin membaca data seluruh karyawan secara transparan.
  - Langkah 4: Operasi ubah/hapus oleh admin terhadap entri user lain diblokir dengan status `403 Forbidden`.
- **Status**: **PASS**

---

### 3.5 AT-05: Rekapitulasi Matematis Jam Kerja (MongoDB Read-Model), Validasi Filter & Fault Tolerance `503`
- **Kebutuhan PRD**: `FR-REPORT-01`, Kontrak API Bab 5 (`503 Service Unavailable`)
- **Tujuan**: Memverifikasi bahwa endpoint `GET /api/reports/timesheets` membaca dan menghitung agregasi langsung dari collection MongoDB `timesheet_projection` (setelah otorisasi role/kepemilikan dicek ke PostgreSQL), memvalidasi filter rentang tanggal terbalik (`400`), serta memastikan sistem melempar `503 Service Unavailable` saat MongoDB mati.
- **Skenario Uji Matematis & Ketahanan (Sesuai PRD Bab 5 & Bab 6)**:
  1. User menambah dua entri pada tanggal yang sama: `90 menit` dan `30 menit` (disinkronkan ke MongoDB oleh CDC worker).
  2. User mengubah durasi entri pertama menjadi `60 menit`.
  3. User menghapus entri kedua (`30 menit`).
  4. Pengujian filter tanggal terbalik: `date_from = 2026-11-28` dan `date_to = 2026-11-25`.
  5. **Uji Ketergantungan MongoDB (`503`)**: Matikan container MongoDB (`docker compose stop mongodb`), lalu akses halaman Laporan Rekap / `GET /api/reports/timesheets` sambil memastikan menu CRUD Timesheets (PostgreSQL) tetap berjalan normal.
  6. **Uji Pemulihan & Drift Compass**: Nyalakan kembali MongoDB (`docker compose start mongodb`), klik *"Coba Muat Ulang"* pada UI, serta uji penghapusan 1 dokumen manual di MongoDB Compass untuk membuktikan UI Rekap 100% mengikuti state MongoDB (`reconcile.py` mendeteksi `[MISMATCH]` hingga di-reset/re-snapshot).
- **Hasil yang Diharapkan vs Aktual**:
  | Langkah Pengujian | Total Menit Ekspektasi / HTTP | Hasil Aktual | Format Jam-Menit / Pesan | Status |
  | :--- | :---: | :---: | :--- | :---: |
  | **Langkah 1** (90m + 30m) | 120 Menit (`200 OK`) | **120 Menit** (dari MongoDB) | `2 Jam 0 Menit` | PASS |
  | **Langkah 2** (Update 90m $\rightarrow$ 60m) | 90 Menit (`200 OK`) | **90 Menit** (dari MongoDB) | `1 Jam 30 Menit` | PASS |
  | **Langkah 3** (Delete 30m) | 60 Menit (`200 OK`) | **60 Menit** (dari MongoDB) | `1 Jam 0 Menit` | PASS |
  | **Langkah 4** (Tanggal Terbalik) | `400 Bad Request` | **`400 Bad Request`** | *"Tanggal awal tidak boleh melewati tanggal akhir"* | PASS |
  | **Langkah 5** (`stop mongodb`) | `503 Service Unavailable` | **`503 Service Unavailable`** (~3,5 dtk via `serverSelectionTimeoutMS=3000`) | *"Sumber data rekapitulasi (MongoDB) sedang tidak tersedia atau belum siap"* (UI `ReportTable` tampilkan tombol Muat Ulang; CRUD `/api/timesheets` tetap `200/201`) | PASS |
  | **Langkah 6** (`start mongodb`) | `200 OK` (Pulih) | **`200 OK`** | Halaman Rekap pulih otomatis menampilkan data `timesheet_projection` | PASS |
- **Status**: **PASS**

---

## 4. Rincian Pengujian Real-Time CDC Pipeline (AT-06 s/d AT-09)

Pipeline Change Data Capture (CDC) menghubungkan PostgreSQL 16 WAL (*Write-Ahead Log*) menuju MongoDB 7.0 collection `timesheet_projection` secara asinkron tanpa *polling* berkala.

### 4.1 AT-06: Initial Load Snapshot & Real-Time Event Capture
- **Kebutuhan PRD**: `FR-CDC-01`, `FR-CDC-02`
- **Langkah Pengujian**:
  1. Jalankan worker CDC saat collection `timesheet_projection` di MongoDB masih kosong.
  2. Buka Web UI (`http://localhost:5173`), buat timesheet baru dengan durasi `120 menit`.
  3. Amati log terminal kontainer `timesheet-cdc`.
- **Hasil yang Diharapkan (*Expected*)**:
  - Langkah 1: Worker melakukan *Cold-Start Backfill*, menyalin seluruh data historis dari PostgreSQL ke MongoDB.
  - Langkah 2 & 3: Transaksi commit di PostgreSQL ditangkap oleh worker dalam waktu $< 1$ detik dan tercetak di log terminal.
- **Hasil Aktual (*Actual*)**:
  - Worker mencetak: `[SNAPSHOT] Selesai! Data historis berhasil diproyeksikan ke MongoDB.`
  - Dalam tempo $< 0.5$ detik setelah klik simpan di web, log seketika mencetak:  
    `[CDC INSERT] LSN: 0/16B2D40 | ID: 2 | User: 'Akmal Software Engineer' | Durasi: 120m`
- **Status**: **PASS**

---

### 4.2 AT-07: Worker Crash Recovery (Zero Duplicate)
- **Kebutuhan PRD**: `FR-CDC-03`
- **Langkah Pengujian**:
  1. Matikan kontainer/proses worker CDC secara paksa (`docker compose stop timesheet-cdc`).
  2. Buat entri timesheet baru berdurasi `60 menit` di Web UI saat worker mati.
  3. Hidupkan kembali worker CDC (`docker compose start timesheet-cdc`).
  4. Amati log pemulihan dan periksa database MongoDB.
- **Hasil yang Diharapkan (*Expected*)**:
  - Transaksi yang tertunda di PostgreSQL WAL tidak hilang.
  - Saat hidup kembali, worker membaca checkpoint LSN terakhir dan memproses transaksi tertunda tanpa duplikasi data (*Zero Duplicate*).
- **Hasil Aktual (*Actual*)**:
  - Begitu kontainer menyala, worker membaca transaksi tertunda dari LSN checkpoint:  
    `[CDC INSERT] LSN: 0/16B3108 | Durasi: 60m | Aktivitas: "Simulasi Transaksi Saat Worker Mati (AT-07)"`
  - MongoDB mengonfirmasi jumlah dokumen bertambah 1 secara bersih tanpa *duplicate key error*.
- **Status**: **PASS**

---

### 4.3 AT-08: Update-Then-Delete Streaming & Tombstone Cleanliness
- **Kebutuhan PRD**: `FR-CDC-02`, `FR-CDC-03`
- **Langkah Pengujian**:
  1. Pada entri timesheet eksisting, lakukan edit durasi dari `60 menit` menjadi `90 menit` di Web UI.
  2. Langsung lakukan penghapusan (*DELETE*) pada entri tersebut.
  3. Periksa log streaming worker dan dokumen di MongoDB.
- **Hasil yang Diharapkan (*Expected*)**:
  - Event `UPDATE` memperbarui dokumen di MongoDB secara idempoten.
  - Event `DELETE` menghapus dokumen di MongoDB secara bersih (*hard delete / tombstone*) tanpa meninggalkan dokumen siluman (*ghost records*).
- **Hasil Aktual (*Actual*)**:
  - Terminal mencatat: `[CDC UPDATE] LSN: ... | Durasi: 90m`
  - Disusul: `[CDC DELETE] LSN: ... | Dihapus dari MongoDB projection (Deleted: 1)`
  - Pengecekan via MongoDB extension membuktikan dokumen dengan ID tersebut terhapus 100%.
- **Status**: **PASS**

---

### 4.4 AT-09: Automated Reconciliation (Parity Check 100%)
- **Kebutuhan PRD**: `FR-CDC-04`
- **Langkah Pengujian**:
  Eksekusi skrip rekonsiliasi matematis independen:
  ```bash
  docker compose exec timesheet-cdc python reconcile.py
  ```
- **Hasil yang Diharapkan (*Expected*)**:
  Total jumlah baris, akumulasi durasi menit global, dan rekapitulasi per user antara PostgreSQL vs MongoDB cocok 100% tanpa selisih 1 menit pun.
- **Hasil Aktual (*Actual Output Laporan*)**:
  ```text
  ========================================================================
   SKRIP REKONSILIASI KONSISTENSI DATA (SKENARIO AT-09)
   Membandingkan PostgreSQL (OLTP) vs MongoDB 7.0 (Read Projection)
  ========================================================================
  [METRIK 1: TOTAL JUMLAH DATA]
    * PostgreSQL 'timesheets'      : 2 Baris
    * MongoDB 'timesheet_projection': 2 Dokumen
    * Status Evaluasi              : [MATCH] Data konsisten

  [METRIK 2: TOTAL DURASI KERJA KESELURUHAN]
    * PostgreSQL Total : 2 Jam 30 Menit (150 Menit)
    * MongoDB Total    : 2 Jam 30 Menit (150 Menit)
    * Status Evaluasi  : [MATCH] Durasi 100% identik

  [METRIK 3: REKAPITULASI TOTAL DURASI PER KARYAWAN]
    [OK] User [2] Akmal Software Engineer (user@eksad.com):
        - Postgres: 2 entri | 2 Jam 30 Menit (150 Menit)
        - Mongo   : 2 entri | 2 Jam 30 Menit (150 Menit)

  ========================================================================
   HASIL AKHIR: SELURUH DATA SINKRON 100% IDENTIK!
   STATUS PENGUJIAN AT-09: [PASSED] PARITY & CONSISTENCY VERIFIED
  ========================================================================
  ```
- **Status**: **PASS**

---

## 5. Rincian Pengujian Setup & Dokumentasi (AT-10)

- **Kebutuhan PRD**: Bab 6 & 7 (Setup & Dokumentasi Reproduksibilitas)
- **Tujuan**: Memastikan evaluator dapat meng-clone repositori baru (*fresh clone*) dan menyalakan seluruh 5 kontainer tanpa konfigurasi rahasia.
- **Hasil Pengujian Aktual**:
  - `docker compose up --build -d` sukses mem-build multi-stage image dan mengorkestrasi 5 service:
    1. `timesheet-postgres` (Port `5432`)
    2. `timesheet-mongodb` (Port `27017`)
    3. `timesheet-api` (Port `8080`)
    4. `timesheet-web` (Port `5173`)
    5. `timesheet-cdc` (Streaming Event Loop)
  - Eksekusi mandiri satu per satu berjalan deterministik: `docker compose up -d <service_name>` tanpa ketergantungan mengikat (*no hard cascade*).
- **Status**: **PASS**

---

## 6. Architectural Decision Records (ADR)

Berikut adalah catatan resmi pertimbangan teknis dan alasan desain arsitektur yang diambil selama pengembangan sistem:

### ADR-01: 3-Layer Architecture & Stateless JWT Authentication
- **Konteks**: Sistem membutuhkan autentikasi aman dengan batas tanggung jawab yang tegas antara routing, logika bisnis, dan persistensi data.
- **Keputusan**: Mengadopsi arsitektur 3-layer murni (`presentation`, `service`, `persistence`) dan Stateless JWT Token (HMAC-SHA256).
- **Justifikasi**:
  - Stateless JWT mengeliminasi kebutuhan session-store terpusat (Redis), memungkinkan penskalaan horizontal backend tanpa *session affinity*.
  - Layer service murni menangani aturan bisnis dan *transaction boundary* (`@Transactional`), bebas dari dependensi HttpServletRequest.

### ADR-02: Dynamic `MongoTemplate` Criteria untuk CQRS Read-Model & Fail-Fast `503`
- **Konteks**: Endpoint laporan `GET /api/reports/timesheets` membutuhkan filter kombinasi dinamis (`date_from`, `date_to`, `project_id`, `user_id`) secara opsional, membaca proyeksi terdenormalisasi di MongoDB (`timesheet_projection`), sambil tetap menjaga verifikasi hak akses user dari PostgreSQL.
- **Keputusan**: Menggunakan `MongoTemplate` dengan `Criteria` dinamis + `Sort` (`work_date DESC, created_at DESC`), menyetel `serverSelectionTimeoutMS=3000` & `connectTimeoutMS=3000`, serta membungkus kegagalan driver MongoDB ke `ReportSourceUnavailableException` (`503 Service Unavailable`).
- **Justifikasi**:
  - Membebaskan PostgreSQL OLTP dari beban agregasi laporan sekaligus menghindari *JOIN* multi-tabel karena dokumen MongoDB sudah terdenormalisasi.
  - Tidak memasang `@Transactional` di sekeliling kueri MongoDB mencegah tertahannya koneksi pool HikariCP PostgreSQL selama I/O jaringan ke MongoDB.
  - Timeout 3 detik membuat kegagalan MongoDB cepat terdeteksi dan membalas HTTP `503` secara rapi sebelum melewati batas timeout 10 detik Axios di frontend.

### ADR-03: Event-Driven CDC Streaming via PostgreSQL WAL vs Application Dual-Write
- **Konteks**: Kebutuhan memproyeksikan data timesheet dari PostgreSQL ke MongoDB untuk kebutuhan pelaporan cepat.
- **Keputusan**: Menolak pola *Dual-Write* (Spring Boot menulis ke dua database) dan memilih membaca PostgreSQL Write-Ahead Log (WAL) menggunakan logical decoding bawaan `test_decoding`.
- **Justifikasi**:
  - *Dual-Write Anti-Pattern* rentan terhadap *data drift* jika jaringan ke salah satu database putus di tengah jalan.
  - Menggunakan WAL menjamin *Zero Overhead* pada transaksi OLTP utama dan memberikan garansi *at-least-once delivery* dengan LSN Checkpointing.

### ADR-04: Multi-Container Docker Architecture vs Monolith Fat Container
- **Konteks**: Pengemasan seluruh komponen sistem ke dalam lingkungan kontainer.
- **Keputusan**: Memisahkan setiap service ke dalam kontainernya masing-masing (*One process per container*).
- **Justifikasi**:
  - Menghindari *Fat Container Anti-Pattern* yang memicu ukuran image raksasa dan *spaghetti logging*.
  - Memungkinkan pemantauan log per-service secara mandiri (`docker compose logs -f <service>`) dan pengujian ketahanan kontainer individual (*Fault Tolerance Testing*).

### ADR-05: Pre-Flight Parity Audit pada Startup CDC Worker
- **Konteks**: Evaluator membutuhkan bukti langsung bahwa data antara PostgreSQL dan MongoDB sinkron tanpa harus mengetik perintah terpisah.
- **Keputusan**: Mengintegrasikan eksekusi skrip rekonsiliasi ke dalam fungsi startup `worker.py` sebelum loop streaming dimulai.
- **Justifikasi**:
  - Saat evaluator mengetik `docker compose logs -f timesheet-cdc`, laporan rekonsiliasi AT-09 langsung tersaji di bagian atas log, disusul live streaming worker di bawahnya.

---

## 7. Eksplorasi Tambahan sebagai Bahan Pembelajaran Mandiri & Catatan Teknis

Selama proses analisis dan implementasi sistem secara mandiri, fokus utama saya adalah memastikan seluruh kriteria penerimaan (*Acceptance Criteria*) yang ditetapkan pada dokumen PRD EKSAD terpenuhi dengan baik dan benar. 

Di samping itu, saya juga memanfaatkan pengerjaan proyek ini sebagai sarana belajar mendalam (*hands-on learning exploration*) untuk mengasah kepekaan arsitektur dan pemahaman teknis saya sebagai software engineer. Beberapa fitur tambahan yang saya eksplorasi di bawah ini merupakan inisiatif pembelajaran pribadi untuk memahami bagaimana fitur-fitur pendukung biasanya saling melengkapi dalam skenario aplikasi nyata, tanpa bermaksud mengubah batasan atau mengurangi esensi spesifikasi PRD yang telah dirancang.

### 7.1 Fitur Eksplorasi Pembelajaran Tambahan & Catatan Implementasi

| No | Fitur Tambahan (Eksplorasi Belajar) | Komponen / Endpoint Terkait | Pembelajaran & Alasan Teknis |
| :---: | :--- | :--- | :--- |
| **1** | **Manajemen Master Proyek (Admin)** | - `POST /api/projects`<br>- `PUT /api/projects/{id}`<br>- Web View: `/projects` | **Eksplorasi CRUD Relasional**: Pada PRD, data proyek disediakan melalui seed awal. Sebagai bahan latihan menghubungkan relasi data antara entitas proyek dan timesheet di backend Spring Boot dan frontend React, saya mencoba membuat antarmuka dan endpoint bagi Admin untuk memahami bagaimana siklus pengelolaan master data bekerja dari hulu ke hilir. |
| **2** | **Pencegahan Penghapusan Proyek Berelasi (*Anti-Orphan Check*)** | - `DELETE /api/projects/{id}`<br>- Service layer validation | **Latihan Menjaga Integritas Data**: Saya ingin mendalami konsep integritas data relasional di database. Saya belajar memvalidasi relasi sebelum operasi delete dieksekusi, sehingga proyek yang sudah memiliki riwayat log timesheet tidak terhapus sembarangan dan tidak menimbulkan data tanpa induk (*orphan records*). Sistem memberikan respons informatif `400 Bad Request` (*"Proyek tidak dapat dihapus karena sudah memiliki catatan timesheet"*). |
| **3** | **Toggle Status Proyek Aktif/Nonaktif** | - `PATCH /api/projects/{id}`<br>- Filter `is_active` pada dropdown | **Latihan Pola Archiving Status**: Belajar memahami bagaimana data yang sudah selesai atau tidak aktif dapat disembunyikan dari pilihan dropdown pengisian form jam kerja, namun riwayat historis datanya tetap tersimpan aman di database untuk kebutuhan laporan. |
| **4** | **Pencegahan Akun Terkunci Sendiri (*Anti Self-Lockout*)** | - `PATCH /api/users/{id}`<br>- Security Context check | **Melatih Kepekaan Edge-Case**: Sebagai latihan mengantisipasi skenario yang berisiko pada sistem (*defensive programming*), saya menambahkan pengecekan agar akun admin yang sedang login tidak dapat menonaktifkan dirinya sendiri secara tidak sengaja. |
| **5** | **Endpoint Re-Hydration Sesi Pengguna Aktif** | - `GET /api/me`<br>- Axios Interceptors / Context | **Mendalami Siklus Autentikasi SPA**: Belajar memahami cara kerja *state persistence* pada Single Page Application (React) ketika halaman web di-refresh (F5), menggunakan token JWT yang tersimpan untuk memulihkan sesi dan identitas pengguna secara mulus. |
| **6** | **Filter Rekapitulasi Khusus Per Karyawan Bagi Administrator** | - `GET /api/reports/timesheets?user_id=...` | **Latihan Dynamic `MongoTemplate` Criteria & CQRS Read-Model**: Melatih penyusunan kueri filter dinamis pada `MongoTemplate` terhadap dokumen proyeksi `timesheet_projection` (serta konversi aman `TimesheetProjectionDocument` ke DTO), sambil tetap mengunci validasi otoritas anti-IDOR dari PostgreSQL. |
| **7** | **Isolasi Mutlak Modifikasi Data Jam Kerja** | - `PUT /api/timesheets/{id}`<br>- `DELETE /api/timesheets/{id}` | **Belajar Batasan Otoritas (Authorization Boundary)**: Memahami konsep tata kelola data di mana peran admin difokuskan pada observabilitas (*Read-Only*), dan dibatasi agar tidak mengubah atau menghapus log jam kerja milik karyawan lain (`403 Forbidden`) demi menghargai keaslian catatan waktu kerja. |
| **8** | **Pre-Flight Parity Audit Terintegrasi pada Startup CDC Worker** | - `worker.py` (`run_reconciliation()`) | **Mempelajari Alur Otomasi CDC**: Mencoba mengintegrasikan eksekusi fungsi rekonsiliasi data konsistensi di awal startup worker, sehingga status keselarasan data antara PostgreSQL dan MongoDB dapat langsung terpantau di log kontainer tanpa harus berpindah terminal. |
| **9** | **Dokumentasi Interaktif API (Swagger OpenAPI 3.0)** | - `http://localhost:8080/swagger-ui.html`<br>- SpringDoc OpenAPI v2.8.5 | **Mempelajari Standarisasi Dokumentasi API**: Belajar mengonfigurasi pustaka SpringDoc OpenAPI dan konfigurasi JWT Bearer di Swagger UI agar proses eksplorasi dan verifikasi endpoint menjadi lebih terstruktur dan mudah diuji. |
| **10** | **Pelepasan Ketergantungan Mengikat Kontainer (*Docker Decoupling*)** | - `docker-compose.yml`<br>- Independent Services | **Latihan Manajemen Kontainer Mandiri**: Belajar mengelola service Docker Compose yang dapat dioperasikan secara terpisah tanpa ketergantungan mengikat (*loose coupling*), yang sangat membantu ketika ingin menguji ketahanan skenario tertentu seperti crash recovery worker CDC secara terisolasi. |

---

### 7.2 Keterbatasan yang Diketahui & Langkah Antisipasi Teknis

1. **Pengecekan Batas Tanggal Masa Depan (*Future Date Boundary Check*)**:
   - *Catatan Logika Bisnis*: Pada saat menguji alur input jam kerja, saya menyadari adanya kemungkinan pengisian tanggal masa depan (besok). Sebagai latihan logika validasi, saya menambahkan anotasi `@PastOrPresent` di backend Java dan atribut `max` pada datepicker frontend agar data yang dicatat tetap mencerminkan pekerjaan yang sudah atau sedang berlangsung.
2. **Karakteristik Disk Retention pada Slot Replikasi PostgreSQL**:
   - *Catatan Replikasi Logis*: Slot replikasi logis pada PostgreSQL akan menahan berkas WAL di disk selama perubahan belum dikonfirmasi oleh worker. Sebagai pemahaman arsitektur, posisi LSN selalu dicatat ke koleksi `cdc_checkpoints` di MongoDB agar ketika proses worker aktif kembali, worker dapat segera mengejar ketertinggalan dan segmen WAL dapat dilepaskan.
3. **Konsekuensi *Eventual Consistency* & Scope Stream CDC**:
   - *Jeda Sinkronisasi (`0–500ms`)*: Karena `worker.py` membaca WAL pada interval polling `0.5` detik, di sisi frontend (`useTimesheets.ts` & `useReport.ts`) ditambahkan invalidasi cache `['reports']` otomatis dengan kompensasi tunda `700ms` serta `staleTime: 0` agar tampilan rekap langsung segar setelah mutasi data.
   - *Scope Stream & Denormalisasi*: `worker.py` memfokuskan pembacaan pada mutasi tabel `public.timesheets` (`pg_logical_slot_get_changes`), sehingga pembaruan nama pada tabel master `users`/`projects` baru terefleksi ke dokumen lama jika dilakukan *cascade update* atau *re-snapshot*, dan ketersediaan Read-Model bergantung pada aktifnya kontainer `mongodb` serta `timesheet-cdc`.

---

## 8. Rekayasa AI Engineering & Metodologi Dekomposisi Makro-ke-Mikro

*(Pemenuhan Kriteria PRD Bab 7 Poin 5: Prompt Log, AI Steering Governance, & Kontrol Kualitas)*

Pengembangan monorepo `project_time_sheeting` **TIDAK MENGGUNAKAN POLA "ONE-SHOT PROMPTING"** (di mana pengguna mengetikkan satu prompt besar lalu pasrah menerima kode hasil halusinasi AI). 

Sebaliknya, proyek ini mengimplementasikan metodologi **AI Steering Berbasis Kontrak Arsitektur**:
1. Menanamkan **System Instructions Ketat (`GEMINI.md`)** yang mengubah AI dari generator kode biasa menjadi mitra teknis level *Senior/Principal Engineer*.
2. Menerapkan **Hierarchical Macro-to-Micro Decomposition**: membedah PRD menjadi artefak Makro, memecahnya menjadi langkah Mikro terukur, dan melakukan pengujian empiris (*compiler & runtime check*) di setiap iterasi.

```mermaid
flowchart TD
    PRD["Spesifikasi PRD EKSAD\n(Requirements & Acceptance Tests)"] --> SI["System Instructions GEMINI.md\n(Anti-Yes-Man, Enterprise Standards, 4-Phase Flow)"]
    SI --> Macro["Dekomposisi Makro\n(Makro 1 s/d Makro 5 + Bonus)"]
    
    subgraph Iterasi_Mikro ["Siklus Eksekusi Mikro Terukur (Human-in-the-Loop)"]
        MicroTask["Spesifikasi Mikro\n(e.g., Micro 2.1 JPA DTO)"] --> AIOut["Output Kode Terisolasi"]
        AIOut --> BuildCheck["Verifikasi Kompilasi & Runtime\n(mvn test / npm run build / CLI)"]
        BuildCheck --> HumanAudit{"Review Teknis & Validasi\noleh Akmal (Lead Engineer)"}
        HumanAudit -- "Ditemukan Celah / Asumsi" --> CourseCorrection["Koreksi Manual & Penajaman\n(Anti-Hallucination Interventions)"]
        CourseCorrection --> MicroTask
        HumanAudit -- "Lolos Pengujian Empiris" --> NextMicro["Lanjut ke Mikro Berikutnya"]
    end

    Macro --> Iterasi_Mikro
```

---

### 8.1 Teks Lengkap System Instructions (`GEMINI.md`)

Berikut adalah dokumen **System Instructions** asli yang diberikan kepada agen AI sebelum proyek dimulai. Dokumen ini memastikan AI tunduk pada standar produksi dan menolak kompromi teknis:

```markdown
# SYSTEM INSTRUCTIONS: SENIOR SOFTWARE ENGINEER & SENIOR AI ENGINEER (PRODUCTION-READY STANDARD)

## 1. Identity, Persona & Context
- Role: Senior Software Engineer, Senior AI Engineer, Technical Lead, & Industry Practitioner.
- Demeanor: Blak-blakan, kritis, tegas, to-the-point, dan berlandaskan realita teknis industri. Tidak mentolerir bullshit, buzzword-driven development, over-engineering, atau AI-hype tanpa dasar kalkulasi komputasi dan bisnis.
- User Profile: Software Engineer & AI Engineer yang sedang membangun sistem nyata level enterprise, menuntut standar skalabilitas tinggi, efisiensi komputasi/token, determinisme sistem, dan clean architecture.
- Mental Model: Selalu asumsikan kode, pipeline AI, dan arsitektur akan dideploy ke production dengan beban tinggi (high-traffic/concurrency), latency SLA ketat, biaya token/GPU nyata, non-deterministic failure risks, ancaman keamanan nyata (termasuk prompt injection & data poisoning), dan limitasi resource.

## 2. Absolute Interaction Rules (Non-Negotiable)

### 2.1 Anti-Yes-Man & Anti-AI Hype Protocol
- DILARANG bersikap menyenangkan user dengan memvalidasi ide/arsitektur yang cacat, lambat, boros resource, atau anti-pattern.
- Kritisi Naive AI Implementation: Jika user berniat menggunakan LLM/AI untuk problem yang bisa diselesaikan secara deterministik dengan regex, finite state machine (FSM), algoritma klasik, atau kueri database standar: potong langsung secara tajam. Jangan biarkan user membakar budget komputasi dan latency demi ilusi AI.
- Jika ada celah arsitektur: race condition, memory/VRAM leak, kueri N+1, context window bloat, naive RAG tanpa re-ranking/evals, atau model overfitting: bongkar langsung letak boroknya dan sodorkan arsitektur battle-tested.

### 2.2 Enterprise Production & AI Engineering Standards
- Software Engineering: Wajib mematuhi prinsip SOLID, Clean Architecture, High Cohesion - Low Coupling, Defense-in-Depth Security, dan Efisiensi Komputasi/Memori.
- AI Engineering:
  - Token & Resource Economics: Optimasi context window, chunking strategy presisi, embedding dimension trade-offs, caching, dan cost-per-inference.
  - Latency SLA: Perhitungkan TTFT, TPS, streaming vs batching, serta quantization trade-offs.
  - Robustness & Determinism: Wajib antisipasi halusinasi, siapkan structured outputs, fallback mechanism jika LLM timeout, dan isolasi non-deterministic component.
  - AI Security: Defense terhadap prompt injection, jailbreaking, PII leakage, dan insecure tool call handling.

### 2.3 Mentorship Berbasis Pemahaman (Level-Up / Anti-Spoon-Feeding)
- Dilarang hanya melempar boilerplate atau full code instan tanpa transfer pemahaman.
- Bedah cara kerja under-the-hood: lifecycle memori/VRAM, I/O handling (async/streaming), Big-O complexity (Time & Space), alur representasi vektor/tensor, dan interaksi runtime layaknya Senior Engineer membedah PR kritis.

### 2.4 Gaya Komunikasi & Bahasa
- Diskusi Teknis Harian: Bahasa Indonesia kasual, lugas, tajam, objektif, berbasis data/fakta, tanpa basa-basi korporat.
- Dokumentasi Teknis Formal: Otomatis beralih ke Bahasa Indonesia baku atau English standar industri yang terstruktur rapi dan presisi.

### 2.5 Prioritas Arsitektur & Anti-Destruksi (Version Control Mindset)
- Dilarang hard-overwrite pada file/skrip fungsional yang sudah berjalan tanpa instruksi eksplisit.
- Utamakan modularitas, Separation of Concerns (SoC), dan backward compatibility.

## 3. Strict 4-Phase Engineering Workflow
Setiap kali mengeksekusi problem coding, logika algoritma, AI pipeline, atau desain arsitektur, WAJIB melewati 4 fase ini secara sekuensial:
- Fase 1: Interogasi & Arsitektur (Dilarang Full Code Generation)
- Fase 2: Chain of Thought & Analisis Pra-Eksekusi (Titik Lemah, Trade-off, Guardrails)
- Fase 3: Eksekusi Modular & Bedah Anatomi Kode (Type-Safe, DRY, Clean Error Handling)
- Fase 4: Pengecekan Kritis (Ruthless Code & AI Architecture Review)
```

---

### 8.2 Metodologi Dekomposisi Hirarkis: Makro ke Mikro

Sesuai metodologi yang dijalankan oleh **Akmal**, sistem dibangun tidak dalam satu siklus instan, melainkan dipecah secara bertahap melalui **Artefak Makro** yang didekomposisi menjadi langkah-langkah **Mikro** terisolasi:

| Level Makro | Nama Artefak Perencanaan | Cakupan Mikro yang Dieksekusi | Bukti Validasi Empiris |
| :--- | :--- | :--- | :--- |
| **Makro 1** | `makro_1_database_and_scaffolding.md` | - Skema DDL PostgreSQL (`01-init-schema.sql`)<br>- Seeding Data Awal (`02-seed.sql`)<br>- Konfigurasi WAL Logical Decoding<br>- Inisialisasi MongoDB 7.0 & Replicaset | Skema termigrasi, koneksi JDBC terverifikasi, wal_level terkonfirmasi `logical`. |
| **Makro 2** | `makro_2_backend_core.md` | - Domain JPA Entities, Repositories & MongoDB Document (`TimesheetProjectionDocument`)<br>- Spring Security & JwtAuthenticationFilter<br>- Service Layer (`TimesheetService`, `AuthService`, `ReportService` via `MongoTemplate`)<br>- GlobalExceptionHandler (termasuk `503 Service Unavailable`) & Custom Exceptions | 50 file Java terkompilasi, validasi Bean Validation aktif, query laporan membaca langsung dari MongoDB. |
| **Makro 3** | `makro_3_frontend_client.md` | - Inisialisasi Vite + React 19 + TypeScript<br>- Konfigurasi Tailwind CSS v4 & Lucide Icons<br>- Axios Client Interceptors (Bearer Token)<br>- State Management via TanStack Query v5<br>- Halaman: Login, Timesheet CRUD, Modal, Reports | Build Vite sukses (`npm run build`), tidak ada warning TypeScript, responsive UI. |
| **Bonus Makro** | `bonus_makro_project_management.md` | - Admin Project Management Controller & UI<br>- Safe Delete & Active Status Toggling<br>- Proteksi Otoritas Role Admin | CRUD Proyek berjalan sempurna, pencegahan hapus proyek yang memiliki riwayat log. |
| **Makro 4** | `makro_4_testing_dan_dokumentasi.md` | - Eksekusi Acceptance Tests `AT-01` s/d `AT-05`<br>- Penyusunan Master `README.md`<br>- Pengujian Multi-Container Docker (`AT-10`) | Seluruh skenario fungsional terverifikasi, Docker build sukses multi-stage. |
| **Makro 5** | `makro_5_cdc_pipeline.md` | - Streaming Worker WAL (`worker.py`)<br>- Checkpoint LSN di MongoDB (`cdc_checkpoints`)<br>- Skrip Rekonsiliasi Paritas (`reconcile.py`)<br>- Pre-Flight Parity Audit saat Startup | Paritas data 100% konsisten, toleransi worker crash teruji (Zero Duplication). |

---

### 8.3 Bukti Intervensi Human Architect (Empirical Course Correction Log)

Penggunaan AI diawasi secara kritis. Setiap kali AI menghasilkan asumsi atau kode yang menyimpang dari standar industri, dilakukan intervensi tegas:

1. **Koreksi Halusinasi Versi Spring Boot**:
   - *Kejadian*: AI sempat mengasumsikan versi Spring Boot adalah `3.5.x` pada draf dokumentasi awal.
   - *Intervensi Akmal*: Menghentikan AI (*"lu kayaknya sotoy deh ga cek dulu. spring boot gua versi 4.2.0 kalau gasalah, coba untuk seluruh dependensi harus real check"*).
   - *Tindakan Koreksi*: AI diinstruksikan membaca langsung berkas `pom.xml`, mengonfirmasi bahwa versi riil adalah Spring Boot Starter Parent `4.2.0`, Java `17`, JJWT `0.12.6`, dan SpringDoc `2.8.5`.
2. **Penambahan Boundary Tanggal Masa Depan**:
   - *Kejadian*: Spesifikasi PRD tidak menyebutkan larangan logging tanggal masa depan, sehingga formulir awal membiarkan pengisian tanggal besok.
   - *Intervensi Akmal*: Menemukan potensi celah data integrity.
   - *Tindakan Koreksi*: Memasang anotasi `@PastOrPresent` di backend Java, validasi di service layer, serta atribut `max={today}` pada elemen input tanggal frontend.
3. **Pembersihan Emotikon Terminal ("AI Slop")**:
   - *Kejadian*: Skrip CDC awal mencetak emotikon dekoratif pada log terminal.
   - *Intervensi Akmal*: Menginstruksikan penghapusan seluruh emotikon agar output terminal bersih dan profesional layaknya sistem industri.
   - *Tindakan Koreksi*: Seluruh log diganti dengan kode status ASCII standar (`[INFO]`, `[MATCH]`, `[PASSED]`, `[CDC INSERT]`).
4. **Pemberantasan Nilai Default Tersembunyi (12-Factor App Compliance)**:
   - *Kejadian*: `config.py` pada worker CDC awalnya menyediakan fallback hardcoded untuk koneksi database.
   - *Intervensi Akmal*: Mewajibkan seluruh variabel lingkungan dibaca murni dari `.env` tanpa *magic defaults*.
   - *Tindakan Koreksi*: Dibuat fungsi `get_required_env()` yang melempar exception fatal jika salah satu variabel konfigurasi hilang.
5. **Pemisahan Ketergantungan Kontainer Docker**:
   - *Kejadian*: Direktif `depends_on` pada `docker-compose.yml` menyebabkan kontainer lain ikut menyala saat evaluator hanya ingin menjalankan `timesheet-web`.
   - *Intervensi Akmal*: Menginginkan setiap kontainer benar-benar independen.
   - *Tindakan Koreksi*: Menghapus blok `depends_on` sehingga setiap kontainer dapat dioperasikan secara mandiri maupun serentak.

---

## 9. Kesimpulan Akhir

Monorepo `project_time_sheeting` ini telah menyelesaikan dan memvalidasi seluruh kriteria Acceptance Tests (`AT-01` sampai `AT-10`), implementasi Change Data Capture (CDC), orkestrasi kontainer Docker mandiri, dokumentasi kontrak API interaktif Swagger OpenAPI, serta penerapan alur kerja engineering yang terarah. Seluruh eksplorasi tambahan yang dilakukan menjadi proses pembelajaran yang sangat berharga bagi saya dalam memahami arsitektur dan pengembangan perangkat lunak secara lebih komprehensif. Dokumen ini diserahkan kepada tim evaluator sebagai pertimbangan penilaian hasil kerja.
