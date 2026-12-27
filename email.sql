CREATE TABLE IF NOT EXISTS bx_verified_email (
 name text PRIMARY KEY REFERENCES users(name),
 fingerprint text NOT NULL UNIQUE,
 verified_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bx_recovery_check ON audit(subject,stamp) WHERE actor='S?curit?';
