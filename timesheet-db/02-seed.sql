-- ==============================================================================
-- DATABASE SEED DATA: TIMESHEET APPLICATION
-- Purpose: Initial mock master data (AT-01 s/d AT-05)
-- Standard: PostgreSQL 16 (Pre-computed BCrypt Blowfish cost 10)
-- Note: Raw passwords are NOT stored in this file. Hashes correspond to:
--       Admin -> admin123 | User -> user123 (documented in README.md)
-- ==============================================================================

-- ==============================================================================
-- 1. Seed Users (Admin & Standard User)
-- Password hashes generated via standard BCrypt ($2a$10$...)
-- ==============================================================================
INSERT INTO users (id, name, email, password_hash, role, active)
VALUES 
    (
        1,
        'System Administrator',
        'admin@eksad.com',
        '$2a$10$8/aWEFMP732zn49xbijxqOMmy264Z8yIC6soFonG7LdfDyoWGkG5e',
        'ADMIN',
        TRUE
    ),
    (
        2,
        'Akmal Software Engineer',
        'user@eksad.com',
        '$2a$10$aEUV0sHvHVAgX7rBLa0eneRmlkN2GiQ3xSzv6JMh6J39Iic2F.XBO',
        'USER',
        TRUE
    )
ON CONFLICT (id) DO NOTHING;

-- Sinkronkan sequence ID users agar insert berikutnya otomatis mulai dari 3
SELECT setval('users_id_seq', (SELECT COALESCE(MAX(id), 1) FROM users));

-- ==============================================================================
-- 2. Seed Master Projects
-- Includes 2 active projects and 1 inactive project (PROHACE) for filter testing
-- ==============================================================================
INSERT INTO projects (id, code, name, active)
VALUES 
    (
        1,
        'PRJ-EKSAD-001',
        'EKSAD Internal Timesheet Platform',
        TRUE
    ),
    (
        2,
        'PRJ-SWF-002',
        'Software Factory',
        TRUE
    ),
    (
        3,
        'PRJ-PROH-003',
        'PROHACE',
        FALSE
    )
ON CONFLICT (id) DO NOTHING;

-- Sinkronkan sequence ID projects agar insert berikutnya otomatis mulai dari 4
SELECT setval('projects_id_seq', (SELECT COALESCE(MAX(id), 1) FROM projects));

-- ==============================================================================
-- 3. Timesheet Records: Empty by design
-- User will create entries organically via the frontend application.
-- ==============================================================================
