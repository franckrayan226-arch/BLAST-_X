CREATE TABLE IF NOT EXISTS bx_devices(endpoint text primary key, name text references users(name), sid text unique references sessions(token) on delete cascade, subscription jsonb not null);
ALTER TABLE inbox ADD COLUMN IF NOT EXISTS delivery text NOT NULL DEFAULT 'Interne';
CREATE OR REPLACE VIEW bx_active_devices AS SELECT d.name,d.endpoint,d.subscription FROM bx_devices d JOIN sessions s ON s.token=d.sid AND s.name=d.name WHERE s.expiry>extract(epoch from now())*1000;
