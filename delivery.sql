CREATE TABLE IF NOT EXISTS bx_delivery (
 proof text primary key,
 id integer NOT NULL REFERENCES inbox(id) ON DELETE CASCADE,
 device text NOT NULL,
 expires timestamptz NOT NULL DEFAULT now()+interval '10 minutes'
);
CREATE INDEX IF NOT EXISTS bx_delivery_expiry ON bx_delivery(expires);
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='bx_console_v1') THEN
 GRANT INSERT(proof,id,device) ON bx_delivery TO bx_console_v1;
 END IF;
END $$;
