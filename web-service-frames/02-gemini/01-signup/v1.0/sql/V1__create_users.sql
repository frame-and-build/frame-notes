-- sql/V1__create_users.sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                VARCHAR(30)     NOT NULL,
    emai                VARCHAR(255)    NOT NULL,
    password_hash       VARCHAR(255)    NOT NULL,
    agree_terms         BOOLEAN         NOT NULL DEFAULT FALSE,
    agree_privacy       BOOLEAN         NOT NULL DEFAULT FALSE,
    agree_marketing     BOOLEAN         NOT NULL DEFAULT FALSE,
    email_varified      BOOLEAN         NOT NULL DEFAULT FALSE,
    status              VARCHAR(20)     NOT NULL DEFAULT 'PENDING_VERIFICATION',
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT chk_users_name_len CHECK (char_length(btrim(name)) BETWEEN 2 AND 30),
    CONSTRAINT chk_users_required_consents CHECK (agree_terms = TRUE AND agree_privacy = TRUE),
    CONSTRAINT chk_users_status CHECK (status IN ('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED'))
);

CREATE INDEX IF NOT EXISTS idx_users_created_at ON users (created_at DESC);