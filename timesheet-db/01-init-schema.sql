-- ==============================================================================
-- DATABASE INITIALIZATION SCHEMA: TIMESHEET APPLICATION
-- Standard: PostgreSQL 16
-- Scope: DDL (Data Definition Language), Constraints, Indexes, Triggers
-- ==============================================================================

-- 0. Cleanup / Idempotency (Reverse dependency order)
DROP TABLE IF EXISTS timesheets CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;

-- ==============================================================================
-- 1. Helper Function: Auto-update updated_at timestamp
-- ==============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- 2. Table: users
-- Deskripsi: Menyimpan kredensial otentikasi, otorisasi (role), dan status aktif.
-- ==============================================================================
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'USER')),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Trigger auto-update timestamp untuk users
CREATE TRIGGER trigger_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ==============================================================================
-- 3. Table: projects
-- Deskripsi: Master data project untuk klasifikasi aktivitas timesheet.
-- ==============================================================================
CREATE TABLE projects (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Trigger auto-update timestamp untuk projects
CREATE TRIGGER trigger_projects_updated_at
BEFORE UPDATE ON projects
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ==============================================================================
-- 4. Table: timesheets
-- Deskripsi: Transaksi log pencatatan durasi kerja per aktivitas user.
-- Constraints: 
-- - duration_minutes WAJIB > 0 (strictly positive integer).
-- - Foreign key ON DELETE RESTRICT untuk menjaga keutuhan data historis.
-- ==============================================================================
CREATE TABLE timesheets (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    project_id BIGINT NOT NULL,
    work_date DATE NOT NULL,
    activity VARCHAR(255) NOT NULL,
    duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_timesheets_user 
        FOREIGN KEY (user_id) 
        REFERENCES users (id) 
        ON DELETE RESTRICT,

    CONSTRAINT fk_timesheets_project 
        FOREIGN KEY (project_id) 
        REFERENCES projects (id) 
        ON DELETE RESTRICT
);

-- Trigger auto-update timestamp untuk timesheets
CREATE TRIGGER trigger_timesheets_updated_at
BEFORE UPDATE ON timesheets
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ==============================================================================
-- 5. Performance Indexes (Optimasi Kueri Rekapitulasi & Filtering)
-- ==============================================================================
-- Composite index untuk filter user + rentang tanggal (kunci utama GET /api/reports/timesheets)
CREATE INDEX idx_timesheets_user_work_date ON timesheets (user_id, work_date);

-- Index foreign key untuk JOIN cepat antara timesheets, users, dan projects
CREATE INDEX idx_timesheets_user_id ON timesheets (user_id);
CREATE INDEX idx_timesheets_project_id ON timesheets (project_id);

-- Index tanggal untuk filter global report admin
CREATE INDEX idx_timesheets_work_date ON timesheets (work_date);

-- Index pencarian cepat user berdasarkan email & project berdasarkan kode
CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_projects_code ON projects (code);
