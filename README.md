# EKSAD Project Time Sheeting Platform (Monorepo)

**Sistem Pencatatan Jam Kerja Karyawan & Real-Time Event-Driven CDC Pipeline**  
**Standar Arsitektur: Enterprise 3-Layer Clean Architecture, Stateless JWT, CQRS Read-Model Projection**  
**Status Evaluasi Teknis: ✅ 100% COMPLETED, TESTED, & DOCKERIZED**  

---

## 1. Ringkasan Sistem & Arsitektur Monorepo

`project_time_sheeting` adalah platform pengelolaan aktivitas dan durasi kerja proyek (*timesheet*) karyawan berbasis web yang dibangun untuk memenuhi standar seleksi teknis enterprise **EKSAD Technology**.

Platform ini mengadopsi pemisahan tanggung jawab (*Separation of Concerns*) dan pola **CQRS (Command Query Responsibility Segregation)**:
- **OLTP (Transactional Engine)**: PostgreSQL 16 menangani seluruh operasi transaksional (ACID) penulisan jam kerja, manajemen akun, master proyek, serta validasi otorisasi (*anti-IDOR*) melalui backend Java 17 Spring Boot.
- **OLAP / Read-Model (Query-Optimized Projection)**: MongoDB 7.0 bertindak sebagai proyeksi dokumen terdenormalisasi (`timesheet_projection`) yang dialirkan secara asinkron (*zero-overhead*) dari **PostgreSQL Write-Ahead Log (WAL)** via pipeline Change Data Capture (CDC), dan dibaca langsung oleh endpoint rekapitulasi `GET /api/reports/timesheets`.

```mermaid
flowchart TD
    subgraph Client_Tier ["Client Tier (Browser)"]
        User["Karyawan / Admin\nhttp://localhost:5173"]
        Swagger["Swagger OpenAPI UI\nhttp://localhost:8080/swagger-ui.html"]
    end

    subgraph App_Tier ["Application Tier (timesheet-network)"]
        Web["timesheet-web\nReact 19 + Nginx Alpine\nPort: 5173"]
        API["timesheet-api\nJava 17 Spring Boot 3-Layer\nPort: 8080"]
        CDC["timesheet-cdc\nPython 3.11 Streaming Worker\nPre-Flight Audit + Checkpoint"]
    end

    subgraph Data_Tier ["Data Tier (Persistent Volumes)"]
        PG[("timesheet-postgres\nPostgreSQL 16 Alpine\nwal_level=logical\nPort: 5432")]
        Mongo[("timesheet-mongodb\nMongoDB 7.0\nRead Projection\nPort: 27017")]
    end

    User -->|"HTTP / SPA"| Web
    Web -->|"REST JSON / Bearer JWT"| API
    Swagger -->|"API Contract Testing"| API
    API -->|"JDBC OLTP & Auth Check"| PG
    API -->|"MongoTemplate Report Read"| Mongo
    PG -->|"Logical Decoding Stream (test_decoding)"| CDC
    CDC -->|"Idempotent Upsert (replace_one)"| Mongo
```

---

## 2. Struktur Direktori Monorepo

```text
project_time_sheeting/
├── .env.example                 # Template variabel lingkungan terpusat (12-Factor App)
├── docker-compose.yml           # Orkestrator 5 Kontainer Docker Mandiri
├── README.md                    # Dokumentasi utama proyek & panduan eksekusi
├── TEST_REPORT.md               # Laporan resmi pengujian acceptance testing (AT-01 s/d AT-10)
│
├── timesheet-db/                # Inisialisasi Database Relasional (PostgreSQL 16)
│   ├── 01-init-schema.sql       # Skema DDL: users, projects, timesheets (Indexes & FK)
│   └── 02-seed.sql              # Data Seed Awal (Admin, User, & Proyek Inisial)
│
├── timesheet-api/               # Backend Core Service (Java 17 Spring Boot)
│   ├── Dockerfile               # Multi-Stage Build (Maven Builder -> JRE 17 Alpine)
│   ├── .dockerignore            # Isolasi build context Docker
│   ├── pom.xml                  # Dependensi Spring Boot 4.2.0, MongoDB, JJWT, SpringDoc
│   └── src/main/java/com/eksad/timesheet/
│       ├── presentation/        # Layer Web/API: Controllers, DTOs, Global Exception Handler (incl. 503)
│       ├── service/             # Layer Bisnis: AuthService, TimesheetService, ProjectService, ReportService
│       ├── persistence/         # Layer Data: JPA Entities/Repositories (PG) & MongoDB Documents
│       └── security/            # Security: JwtAuthenticationFilter, BCrypt, SecurityConfig
│
├── timesheet-web/               # Frontend Client (React 19 + TypeScript + Vite + Tailwind v4)
│   ├── Dockerfile               # Multi-Stage Build (Node 20 Builder -> Nginx 1.27 Alpine)
│   ├── nginx.conf               # Nginx SPA Routing (Fallback index.html + Gzip)
│   ├── .dockerignore            # Isolasi node_modules & dist
│   ├── package.json             # React 19.3.1, TanStack Query v5, Axios, Tailwind v4
│   └── src/
│       ├── api/                 # Axios Client & Interceptors (Bearer Token & Error Boundary)
│       ├── components/          # Reusable UI: Mini Sidebar, Modal, Table, Metric Cards
│       ├── context/             # AuthContext (Session Persistence & User State)
│       ├── hooks/               # TanStack Query Hooks & Cache Invalidation Sync
│       └── pages/               # Views: Login, Timesheets, Projects, Users, Reports
│
└── timesheet-cdc/               # Real-Time CDC Pipeline (PostgreSQL WAL -> MongoDB 7.0)
    ├── Dockerfile               # Python 3.11-slim Event-Driven Streaming Container
    ├── .dockerignore            # Isolasi cache __pycache__
    ├── requirements.txt         # psycopg2-binary, pymongo, python-dotenv
    ├── config.py                # 12-Factor App Config (Strict Fail-Fast Validation)
    ├── worker.py                # Logical Decoding Engine (Pre-Flight Audit + Checkpoint LSN)
    └── reconcile.py             # Skrip Rekonsiliasi Matematis Paritas Data (AT-09)
```

---

## 3. Versi Dependensi & Runtime Riil (Verified)

Seluruh versi di bawah ini telah diverifikasi secara empiris langsung pada file konfigurasi proyek dan lingkungan eksekusi host:

| Komponen / Modul | Pustaka / Runtime | Versi Terverifikasi | Keterangan & Peran |
| :--- | :--- | :---: | :--- |
| **Host Runtime** | Docker Engine | `v29.9.2` (build `a82e528`) | Container Virtualization Host |
| | Java JDK | OpenJDK `17.0.17` Temurin | Java 17 LTS Runtime Host |
| | Node.js & npm | `v22.21.0` (npm `10.9.4`) | JavaScript Runtime & Package Manager |
| | Python | `3.11.0` | Python Runtime Host |
| **Backend API** | Spring Boot Starter Parent | `4.2.0` | Core Framework Backend |
| (`timesheet-api`) | Java Compilation Target | `17` | Bytecode Level Java 17 |
| | JJWT (`io.jsonwebtoken`) | `0.12.6` | Stateless Authentication (HMAC-SHA256) |
| | SpringDoc OpenAPI | `2.8.5` | Swagger UI 3.0 Documentation |
| | Dotenv-Java | `3.2.0` | Otomatisasi pembacaan `.env` lokal |
| | PostgreSQL JDBC Driver | Managed `42.x` | Driver Database Relasional |
| | Spring Data MongoDB | `5.2.0` (`mongodb-driver-sync 5.13.0`) | Query Read-Model Proyeksi Laporan Rekap |
| **Frontend Web** | React & React DOM | `19.3.1` | UI Library Core |
| (`timesheet-web`) | React Router DOM | `7.18.7` | Client-Side SPA Routing |
| | TanStack React Query | `5.108.4` | Asynchronous Server-State Management |
| | Axios | `1.21.1` | HTTP Client with Interceptors |
| | Vite & @tailwindcss/vite | `8.3.6` & `4.3.5` | Next-Generation Build Tool & CSS Engine |
| | Tailwind CSS | `4.3.5` | Utility-First Modern CSS |
| | TypeScript | `6.0.3` | Strict Static Typing |
| | Lucide React | `1.81.0` | Iconography System |
| **CDC Engine** | PyMongo | `4.20.2` | Driver MongoDB NoSQL Client |
| (`timesheet-cdc`) | psycopg2-binary | `2.9.9` | Driver PostgreSQL Logical Replication |
| | python-dotenv | `1.0.0` | Parser Environment Variable Python |
| **Docker Images** | PostgreSQL Official | `postgres:16-alpine` | OLTP Source with `wal_level=logical` |
| | MongoDB Official | `mongo:7.0` | Read-Model Projection Target |
| | Nginx Official | `nginx:1.27-alpine` | High-Performance Static Web Server |

---

## 4. Konfigurasi Lingkungan (`.env`)

Sistem mengadopsi standar **12-Factor App (Config in Environment)**. Untuk mempermudah reviewer/evaluator dalam pengujian, seluruh konfigurasi inisial sudah disediakan di `.env.example`.

> [!NOTE]
> **Catatan Keamanan (AppSec Awareness)**: Seluruh kredensial di bawah (`postgres`, `mongopass`, `admin123`) merupakan **nilai fiktif/mock khusus lingkungan pengujian lab lokal (*localhost only*)**. Pada deployment server production nyata, file `.env` wajib dimasukkan ke `.gitignore` dan dikelola melalui *Enterprise Secret Manager* (seperti AWS Secrets Manager, HashiCorp Vault, atau K8s Secrets).

Reviewer cukup menyalin template `.env.example` menjadi `.env` di root monorepo:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# Linux / macOS
cp .env.example .env
```

### Rincian Variabel Lingkungan:
```properties
# --- Database PostgreSQL 16 (OLTP) ---
POSTGRES_DB=timesheet_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_HOST=localhost
POSTGRES_PORT=5432

# --- Backend Application (Spring Boot) ---
SERVER_PORT=8080
SPRING_PROFILES_ACTIVE=dev

# --- Security & JWT (256-bit Secret Key) ---
JWT_SECRET=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
JWT_EXPIRATION_MS=86400000

# --- Seed Accounts Kredensial ---
SEED_ADMIN_EMAIL=admin@eksad.com
SEED_ADMIN_PASSWORD=admin123
SEED_USER_EMAIL=user@eksad.com
SEED_USER_PASSWORD=user123

# --- Frontend Web Client ---
VITE_API_BASE_URL=http://localhost:8080/api

# --- CDC Pipeline & MongoDB 7.0 ---
MONGO_INITDB_ROOT_USERNAME=mongoadmin
MONGO_INITDB_ROOT_PASSWORD=mongopass
MONGO_HOST=localhost
MONGO_PORT=27017
MONGO_DB=timesheet_cdc_db
MONGO_PROJECTION_COLLECTION=timesheet_projection
MONGO_CHECKPOINT_COLLECTION=cdc_checkpoints
CDC_SLOT_NAME=timesheet_cdc_slot
CDC_PLUGIN=test_decoding
```

---

## 5. Panduan Menjalankan Sistem (Dual-Mode Execution)

### Mode 1: Full Multi-Container Docker (Direkomendasikan untuk Evaluator)
> **Nol Dependensi Host**: Evaluator tidak perlu menginstal Java, Maven, Node.js, atau Python di komputer lokal. Seluruh 5 kontainer berjalan mandiri dan terisolasi.

1. **Persiapan Variabel Lingkungan (.env)**:
   Sebelum menjalankan kontainer, pastikan file konfigurasi `.env` telah disalin dari template `.env.example`:
   ```bash
   cp .env.example .env
   ```

2. **Build Image & Jalankan Seluruh 5 Kontainer Sekaligus**:
   Gunakan flag `--build` agar Docker Compose mem-build image kustom (`timesheet-api`, `timesheet-web`, `timesheet-cdc`) secara otomatis dari `Dockerfile` multi-stage masing-masing dan mengunduh image database resmi (`postgres:16-alpine`, `mongo:7.0`):
   ```bash
   docker compose up --build -d
   ```
   > **Catatan Alur Build**:
   > - Jika reviewer ingin melakukan proses build image terlebih dahulu secara terpisah sebelum menjalankan kontainer:
   >   ```bash
   >   docker compose build
   >   docker compose up -d
   >   ```
   > - Proses build pada pengujian pertama (*fresh clone*) membutuhkan waktu 1–2 menit untuk mengunduh base image Alpine dan dependensi Maven/npm.

3. **Periksa Status Kontainer**:
   Pastikan seluruh 5 service berstatus `Up` / `running`:
   ```bash
   docker compose ps
   ```

4. **Menjalankan / Re-build Kontainer Tertentu (Opsional)**:
   ```bash
   # Re-build dan jalankan service tertentu saja (misal pasca perubahan kode frontend):
   docker compose up --build -d timesheet-web

   # Menjalankan service tanpa re-build:
   docker compose up -d postgres mongodb
   docker compose up -d timesheet-api
   docker compose up -d timesheet-cdc

   # Matikan service tertentu (misal simulasi crash worker AT-07):
   docker compose stop timesheet-cdc
   ```

5. **Membaca Log Per Service Secara Terisolasi**:
   ```bash
   docker compose logs -f timesheet-cdc  # Log streaming CDC & audit rekonsiliasi AT-09
   docker compose logs -f timesheet-api  # Log Spring Boot
   docker compose logs -f timesheet-web  # Log Nginx Access & Error
   ```

6. **Mematikan Seluruh Kontainer**:
   ```bash
   docker compose down
   ```

---

### Mode 2: Hybrid Local Developer Mode (Untuk Pengembangan Aktif)
> Menjalankan database di Docker, sementara backend dan frontend berjalan di host untuk *fast hot-reload*.

1. **Nyalakan Database Saja di Docker**:
   ```bash
   docker compose up -d postgres mongodb
   ```
2. **Jalankan Backend Spring Boot**:
   ```bash
   cd timesheet-api
   ./mvnw spring-boot:run
   ```
3. **Jalankan Frontend React (Terminal Baru)**:
   ```bash
   cd timesheet-web
   npm install
   npm run dev
   ```
4. **Jalankan CDC Worker (Terminal Baru)**:
   ```bash
   cd timesheet-cdc
   pip install -r requirements.txt
   python worker.py
   ```

---

## 6. Matriks Akun Seed Bawaan (Default Credentials)

Database otomatis memuat akun inisial melalui file `timesheet-db/02-seed.sql`:

| Akun Role | Email Kredensial | Password Baku | Otoritas & Batasan Hak Akses |
| :--- | :--- | :--- | :--- |
| **ADMINISTRATOR** | `admin@eksad.com` | `admin123` | Akses Penuh: Buat User, Edit/Nonaktifkan User (Anti self-lockout), Manajemen Master Proyek (Tambah, Ubah, Toggle, Safe Delete 409), Filter Rekap Lintas User. Dilarang mengubah/menghapus log milik karyawan lain. |
| **EMPLOYEE (USER)** | `user@eksad.com` | `user123` | Akses Personal: Catat Log Kerja, Ubah/Hapus Log milik sendiri, Filter Rekap pribadi. Menu Karyawan dan Proyek tersembunyi. Isolasi IDOR 100% (Akses log orang lain `403 Forbidden`). |

---

## 7. Kontrak API Riil (Spring Boot REST Endpoints)

Dokumentasi OpenAPI 3.0 interaktif dapat diakses pada: **`http://localhost:8080/swagger-ui.html`**.

| Method | Path | Controller | Otorisasi | Status Code | Deskripsi & Validasi |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/login` | `AuthController` | Public (`permitAll`) | `200 OK` | Login akun aktif, mengembalikan Stateless JWT Bearer Token. |
| `POST` | `/api/auth/logout` | `AuthController` | Public (`permitAll`) | `204 No Content` | Logout akun terautentikasi (Client-side token invalidation). |
| `GET` | `/api/me` | `AuthController` | Authenticated | `200 OK` | Profil akun yang sedang login (`id`, `name`, `email`, `role`). |
| `GET` | `/api/users` | `UserController` | `hasRole('ADMIN')` | `200 OK` | Mengambil seluruh daftar karyawan (Admin only). |
| `POST` | `/api/users` | `UserController` | `hasRole('ADMIN')` | `201 Created` | Membuat user baru (Email unik, tolak duplikasi `409 Conflict`). |
| `PATCH`| `/api/users/{id}` | `UserController` | `hasRole('ADMIN')` | `200 OK` | Mengubah nama, role, atau status aktif user (Anti self-lockout). |
| `GET` | `/api/projects` | `ProjectController` | Authenticated | `200 OK` | Mengambil proyek dengan `active = true` untuk dropdown UI. |
| `GET` | `/api/projects/all` | `ProjectController` | `hasRole('ADMIN')` | `200 OK` | Mengambil seluruh proyek (aktif & nonaktif) untuk kelola proyek. |
| `POST` | `/api/projects` | `ProjectController` | `hasRole('ADMIN')` | `201 Created` | Menambah master proyek baru (Kode unik `409 Conflict`). |
| `PUT` | `/api/projects/{id}` | `ProjectController` | `hasRole('ADMIN')` | `200 OK` | Mengubah nama dan kode proyek (Admin only). |
| `PATCH`| `/api/projects/{id}` | `ProjectController` | `hasRole('ADMIN')` | `200 OK` | Toggle status aktif/nonaktif proyek secara instan. |
| `DELETE`| `/api/projects/{id}` | `ProjectController` | `hasRole('ADMIN')` | `204 No Content` | Hapus proyek bersyarat (Tolak `409 Conflict` jika berelasi timesheet). |
| `GET` | `/api/timesheets` | `TimesheetController` | Authenticated | `200 OK` | User: hanya miliknya; Admin: seluruh timesheet karyawan. |
| `POST` | `/api/timesheets` | `TimesheetController` | Authenticated | `201 Created` | Tambah log kerja (Durasi `@Min(1)`, tanggal `@PastOrPresent` wajib). |
| `GET` | `/api/timesheets/{id}` | `TimesheetController` | Authenticated | `200 OK` | Detail timesheet (Isolasi IDOR: User lain melempar `403 Forbidden`). |
| `PUT` | `/api/timesheets/{id}` | `TimesheetController` | Authenticated | `200 OK` | Ubah log kerja (Hanya pemilik entri yang diizinkan, user lain `403`). |
| `DELETE`| `/api/timesheets/{id}` | `TimesheetController` | Authenticated | `204 No Content` | Hapus log kerja (Hanya pemilik entri yang diizinkan, user lain `403`). |
| `GET` | `/api/reports/timesheets` | `ReportController` | Authenticated | `200 OK` / `503` | Rekapitulasi `SUM(duration_minutes)` membaca langsung dari MongoDB (`timesheet_projection`) dengan validasi role/ID ke PostgreSQL. Mengembalikan `503 Service Unavailable` jika MongoDB mati/tidak siap. Filter: `date_from`, `date_to`, `project_id`, `user_id`. |

---

## 8. Real-Time CDC Pipeline (PostgreSQL WAL -> MongoDB 7.0)

Sistem mengimplementasikan pipeline Change Data Capture (CDC) nir-beban (*zero-overhead*) dari PostgreSQL Write-Ahead Log (WAL) menuju MongoDB 7.0 collection `timesheet_projection`:

### Fitur Unggulan Engine CDC:
1. **Initial Load Snapshot (Cold-Start Backfill)**: Jika MongoDB kosong saat pertama kali hidup, worker otomatis menyalin seluruh data historis dari PostgreSQL dalam bentuk terdenormalisasi.
2. **Pre-Flight Parity Audit**: Setiap kali kontainer `timesheet-cdc` dinyalakan, log otomatis menampilkan laporan rekonsiliasi matematis **AT-09** di bagian atas, disusul live streaming worker di bawahnya.
3. **Idempotent Upsert & LSN Checkpointing**: Menggunakan `replace_one` berbasis ID timesheet untuk mencegah duplikasi data, dan menyimpan posisi byte LSN terakhir ke collection `cdc_checkpoints`.

### Cara Menjalankan & Memverifikasi Audit CDC:
Cukup nyalakan kontainer CDC dan amati log-nya:
```bash
# 1. Jalankan kontainer CDC
docker compose up -d timesheet-cdc

# 2. Pantau log terpadu (Audit Rekonsiliasi + Live Streaming Worker)
docker compose logs -f timesheet-cdc
```
*Catatan: Jika evaluator ingin menjalankan audit rekonsiliasi ulang secara on-demand kapan saja setelah memanipulasi data di web, cukup jalankan:*
```bash
docker compose exec timesheet-cdc python reconcile.py
```

---

## 9. Panduan Koneksi Client Database Lokal (DBeaver & MongoDB Compass)

Seluruh port database pada `docker-compose.yml` di-binding secara ketat ke loopback IPv4 (`127.0.0.1`) agar aman dari jaringan publik namun tetap dapat diakses langsung oleh GUI client di mesin lokal:

### A. PostgreSQL (Write-Model OLTP) via DBeaver
1. Pastikan kontainer database menyala (`docker compose up -d postgres`).
2. Buka **DBeaver** &rarr; klik **New Database Connection** &rarr; pilih **PostgreSQL**.
3. Isi parameter koneksi sesuai konfigurasi `.env` lokal Anda:
   - **Host:** `127.0.0.1`
   - **Port:** `5432` (nilai `POSTGRES_PORT`)
   - **Database:** `timesheet_db` (nilai `POSTGRES_DB`)
   - **Username:** `postgres` (nilai `POSTGRES_USER`)
   - **Password:** *(isi sesuai nilai `POSTGRES_PASSWORD` di `.env`)*
4. Klik **Test Connection** &rarr; **Finish**. Tabel utama berada di schema `public`: `users`, `projects`, dan `timesheets`.

### B. MongoDB (Read-Model Proyeksi CDC) via MongoDB Compass
1. Pastikan kontainer MongoDB menyala (`docker compose up -d mongodb`).
2. Buka **MongoDB Compass** &rarr; klik **Add new connection**.
3. Tempel URI koneksi berikut (sesuaikan username, password, dan nama database dengan `.env`):
   ```text
   mongodb://<MONGO_INITDB_ROOT_USERNAME>:<MONGO_INITDB_ROOT_PASSWORD>@127.0.0.1:27017/timesheet_cdc_db?authSource=admin
   ```
   *(Contoh dengan nilai mock pada konfigurasi lab: `mongodb://mongoadmin:mongopass@127.0.0.1:27017/timesheet_cdc_db?authSource=admin`)*.
4. Klik **Save & Connect**.
   > **Catatan Penting Koneksi MongoDB**:
   > - Gunakan `127.0.0.1` (bukan `localhost`) untuk menghindari timeout resolusi IPv6 `::1` di Windows karena Docker binding ke IPv4 `127.0.0.1`.
   > - Parameter **`?authSource=admin` wajib disertakan**, karena kredensial root `MONGO_INITDB_ROOT_USERNAME` didaftarkan oleh image resmi `mongo:7.0` pada database sistem `admin`, bukan di dalam `timesheet_cdc_db`.
5. Setelah terhubung, buka database **`timesheet_cdc_db`** untuk memeriksa dua collection utama:
   - `timesheet_projection` (dokumen terdenormalisasi yang dibaca oleh halaman Laporan Rekap).
   - `cdc_checkpoints` (posisi pointer `last_lsn` terakhir worker CDC).

---

## 10. Laporan Formal Acceptance Testing (AT-01 s/d AT-10)

Untuk membaca rincian lengkap langkah pengujian, hasil observasi empiris, Architectural Decision Records (ADR), keterbatasan sistem yang diketahui (*Known Limitations*), dan catatan evaluasi AI Engineering, silakan buka dokumen resmi:

👉 **[TEST_REPORT.md](TEST_REPORT.md)**

---

*Project Monorepo dikembangkan & diverifikasi secara profesional sesuai standar PRD EKSAD Technology.*
