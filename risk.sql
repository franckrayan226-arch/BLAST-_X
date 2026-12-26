CREATE TABLE IF NOT EXISTS bx_limits(bucket text primary key, hits int not null, expires timestamptz not null);
CREATE INDEX IF NOT EXISTS bx_limits_expiry ON bx_limits(expires);
CREATE INDEX IF NOT EXISTS bx_due ON users(cycle,name) WHERE wire>=0 and pay<0;
CREATE INDEX IF NOT EXISTS bx_session_owner ON sessions(name);
CREATE INDEX IF NOT EXISTS bx_mail ON inbox(name,id DESC);
CREATE OR REPLACE VIEW bx_exposure AS SELECT count(*) AS open_count,coalesce(sum(stake),0) AS open_stakes,coalesce(sum(stake*15/10),0) AS max_pay,coalesce(sum(stake/2),0) AS max_loss,(SELECT coalesce(sum(stake-pay),0) FROM rounds) AS realized FROM users WHERE wire>=0 AND pay<0;
DO $$ BEGIN
IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conname='bx_payout_v1' AND conrelid='rounds'::regclass) THEN
 ALTER TABLE rounds ADD CONSTRAINT bx_payout_v1 CHECK (stake IS NOT NULL AND pay IS NOT NULL AND pay*10 IN (stake,2*stake,3*stake,4*stake,5*stake,11*stake,12*stake,13*stake,14*stake,15*stake) AND balance>=0);
END IF;
END $$;
