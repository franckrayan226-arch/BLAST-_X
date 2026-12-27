CREATE TABLE IF NOT EXISTS bx_guard(name text PRIMARY KEY REFERENCES users(name),sealed text NOT NULL,active boolean NOT NULL DEFAULT false,step bigint DEFAULT -1 NOT NULL,created timestamptz DEFAULT now() NOT NULL);
CREATE TABLE IF NOT EXISTS bx_challenges(id text PRIMARY KEY,scope text NOT NULL,answer text NOT NULL,expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS bx_switch(singleton boolean PRIMARY KEY CHECK(singleton),paused boolean NOT NULL DEFAULT false);
INSERT INTO bx_switch(singleton) VALUES(true) ON CONFLICT DO NOTHING;
DO $$ BEGIN IF EXISTS(SELECT FROM pg_roles WHERE rolname='bx_console_v1') THEN
 GRANT SELECT,UPDATE(paused) ON bx_switch TO bx_console_v1;
END IF; END $$;

ALTER TABLE bx_guard ADD COLUMN IF NOT EXISTS recovery_hash text;
