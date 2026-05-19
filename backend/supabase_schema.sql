-- ============================================================
-- SCHEMA SUPABASE — RecSys AI v5
-- Migrations versionnées — exécuter dans l'ordre
-- Supabase Dashboard → SQL Editor → New Query → Run
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── MIGRATION 001 — Tables de base ───────────────────────────
-- ─── 1. USERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name     TEXT NOT NULL,
  last_name      TEXT NOT NULL,
  email          TEXT UNIQUE NOT NULL,
  password       TEXT NOT NULL,
  company        TEXT DEFAULT '',
  phone          TEXT DEFAULT '',
  is_subscribed  BOOLEAN DEFAULT FALSE,
  email_verified BOOLEAN DEFAULT FALSE,      -- v5: vérification email
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 2. SUBSCRIPTIONS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  plan              TEXT NOT NULL CHECK (plan IN ('starter','pro','enterprise')),
  plan_name         TEXT NOT NULL,
  plan_price        INTEGER DEFAULT 0,
  plan_requests     INTEGER DEFAULT 0,
  plan_models       INTEGER DEFAULT 0,
  status            TEXT DEFAULT 'active',
  card_last4        TEXT,
  start_date        TIMESTAMPTZ DEFAULT NOW(),
  end_date          TIMESTAMPTZ DEFAULT NOW() + INTERVAL '30 days',
  next_billing_date TIMESTAMPTZ DEFAULT NOW() + INTERVAL '30 days',
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 3. JOBS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS jobs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID REFERENCES users(id) ON DELETE CASCADE,
  file_name           TEXT NOT NULL,
  file_size           BIGINT DEFAULT 0,
  status              TEXT DEFAULT 'pending',
  progress            INTEGER DEFAULT 0,
  current_step        TEXT DEFAULT '',
  current_step_index  INTEGER DEFAULT 0,
  metrics             JSONB DEFAULT NULL,
  api_key             TEXT DEFAULT NULL,
  endpoint            TEXT DEFAULT NULL,
  results_sent        BOOLEAN DEFAULT FALSE,
  results_sent_at     TIMESTAMPTZ DEFAULT NULL,
  started_at          TIMESTAMPTZ DEFAULT NOW(),
  completed_at        TIMESTAMPTZ DEFAULT NULL,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 4. CLIENT APIS ───────────────────────────────────────────
-- NOTE: endpoint et api_key sont ici la source de vérité.
-- La table jobs ne stocke ces champs que temporairement lors de la création.
-- Ne PAS lire endpoint/api_key depuis jobs en production.
CREATE TABLE IF NOT EXISTS client_apis (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  endpoint    TEXT NOT NULL,
  api_key     TEXT NOT NULL,
  total_calls INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 5. NOTIFICATIONS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  subject     TEXT NOT NULL,
  message     TEXT NOT NULL,
  is_read     BOOLEAN DEFAULT FALSE,
  email_sent  BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 6. REVENUE ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS revenue (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES users(id) ON DELETE SET NULL,
  amount       INTEGER NOT NULL,
  plan         TEXT NOT NULL,
  period_year  INTEGER NOT NULL,
  period_month INTEGER NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── MIGRATION 002 — Sécurité auth v5 ─────────────────────────

-- ─── 7. EMAIL VERIFICATION TOKENS ─────────────────────────────
CREATE TABLE IF NOT EXISTS email_verification_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  token      TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 8. PASSWORD RESET TOKENS ─────────────────────────────────
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  token      TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 9. REVOKED TOKENS (blacklist JWT) ────────────────────────
CREATE TABLE IF NOT EXISTS revoked_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_jti  TEXT UNIQUE NOT NULL,   -- JWT ID (jti claim)
  expires_at TIMESTAMPTZ NOT NULL,   -- Pour nettoyage automatique
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── MIGRATION 003 — Audit & traçabilité ──────────────────────

-- ─── 10. ADMIN AUDIT LOG ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_audit_log (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_email TEXT NOT NULL,
  action      TEXT NOT NULL,          -- ex: 'delete_user', 'update_subscription'
  target_type TEXT,                   -- ex: 'user', 'job', 'subscription'
  target_id   TEXT,                   -- UUID de l'entité concernée
  details     JSONB DEFAULT NULL,     -- Données supplémentaires (ancien état, etc.)
  ip_address  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INDEX ────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_users_email          ON users(email);
CREATE INDEX IF NOT EXISTS idx_subs_user            ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_jobs_user            ON jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status          ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_notifs_user          ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifs_unread        ON notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX IF NOT EXISTS idx_revenue_period       ON revenue(period_year, period_month);
CREATE INDEX IF NOT EXISTS idx_verify_tokens_token  ON email_verification_tokens(token);
CREATE INDEX IF NOT EXISTS idx_reset_tokens_token   ON password_reset_tokens(token);
CREATE INDEX IF NOT EXISTS idx_revoked_jti          ON revoked_tokens(token_jti);
CREATE INDEX IF NOT EXISTS idx_revoked_expires      ON revoked_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_audit_admin          ON admin_audit_log(admin_email);
CREATE INDEX IF NOT EXISTS idx_audit_created        ON admin_audit_log(created_at DESC);

-- ─── NETTOYAGE AUTOMATIQUE (tokens expirés) ───────────────────
-- À exécuter dans un cron Supabase ou pg_cron si disponible
-- DELETE FROM revoked_tokens WHERE expires_at < NOW();
-- DELETE FROM email_verification_tokens WHERE expires_at < NOW();
-- DELETE FROM password_reset_tokens WHERE expires_at < NOW();

-- ─── RLS (Row Level Security) ─────────────────────────────────
ALTER TABLE users                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions            ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_apis              ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications            ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_verification_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE password_reset_tokens    ENABLE ROW LEVEL SECURITY;
ALTER TABLE revoked_tokens           ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_log          ENABLE ROW LEVEL SECURITY;

-- Politiques pour le service backend (service role key bypass RLS automatiquement)
CREATE POLICY "svc_all_users"    ON users                     FOR ALL USING (true);
CREATE POLICY "svc_all_subs"     ON subscriptions             FOR ALL USING (true);
CREATE POLICY "svc_all_jobs"     ON jobs                      FOR ALL USING (true);
CREATE POLICY "svc_all_apis"     ON client_apis               FOR ALL USING (true);
CREATE POLICY "svc_all_notifs"   ON notifications             FOR ALL USING (true);
CREATE POLICY "svc_all_revenue"  ON revenue                   FOR ALL USING (true);
CREATE POLICY "svc_all_verify"   ON email_verification_tokens FOR ALL USING (true);
CREATE POLICY "svc_all_reset"    ON password_reset_tokens     FOR ALL USING (true);
CREATE POLICY "svc_all_revoked"  ON revoked_tokens            FOR ALL USING (true);
CREATE POLICY "svc_all_audit"    ON admin_audit_log           FOR ALL USING (true);

-- ─── TRIGGER: updated_at automatique ─────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_subs_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_apis_updated_at
  BEFORE UPDATE ON client_apis
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Admin par défaut ─────────────────────────────────────────
-- admin@recsys-ai.io / Rcs@Admin7#Ai2025!
-- (géré via variable d'environnement ADMIN_EMAIL et ADMIN_PASSWORD)
