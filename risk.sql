CREATE TABLE IF NOT EXISTS bx_referrals(
 cycle integer NOT NULL,player text NOT NULL,partner text NOT NULL REFERENCES users(name),
 base_fee integer NOT NULL CHECK(base_fee>0),
 PRIMARY KEY(player,cycle),FOREIGN KEY(player,cycle) REFERENCES rounds(name,cycle),CHECK(player<>partner)
);
CREATE INDEX IF NOT EXISTS bx_partner ON bx_referrals(partner,cycle);
CREATE TABLE IF NOT EXISTS bx_limits(bucket text primary key, hits int not null, expires timestamptz not null);
CREATE INDEX IF NOT EXISTS bx_limits_expiry ON bx_limits(expires);
CREATE INDEX IF NOT EXISTS bx_due ON users(cycle,name) WHERE wire>=0 and pay<0;
CREATE INDEX IF NOT EXISTS bx_session_owner ON sessions(name);
CREATE INDEX IF NOT EXISTS bx_mail ON inbox(name,id DESC);
CREATE OR REPLACE VIEW bx_exposure AS SELECT count(*) AS open_count,coalesce(sum(stake),0) AS open_stakes,coalesce(sum(stake),0) AS max_pay,0::bigint AS max_loss,(SELECT coalesce(sum(stake-pay),0) FROM rounds) AS realized FROM users WHERE wire>=0 AND pay<0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS pool_cycle integer;
CREATE TABLE IF NOT EXISTS bx_pools(
 cycle integer PRIMARY KEY,players integer NOT NULL CHECK(players>0),
 stakes bigint NOT NULL CHECK(stakes>0),paid bigint NOT NULL,fee bigint NOT NULL,
 refunded boolean NOT NULL,CHECK(paid+fee=stakes),
 CHECK(CASE WHEN refunded THEN fee=0 ELSE fee*5=stakes END)
);
ALTER TABLE rounds DROP CONSTRAINT IF EXISTS bx_payout_v1;
DO $$ BEGIN
IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conname='bx_payout_v2' AND conrelid='rounds'::regclass) THEN
 ALTER TABLE rounds ADD CONSTRAINT bx_payout_v2 CHECK (stake IS NOT NULL AND pay IS NOT NULL AND pay*10 BETWEEN stake AND 15*stake AND balance>=0);
END IF;
END $$;

CREATE TABLE IF NOT EXISTS bx_sas_tests(
 name text REFERENCES users(name),ref text,params text NOT NULL,external_id text UNIQUE NOT NULL,
 status text NOT NULL,PRIMARY KEY(name,ref)
);

CREATE TABLE IF NOT EXISTS bx_push_tests(
 proof text PRIMARY KEY,sid text NOT NULL REFERENCES sessions(token) ON DELETE CASCADE,
 id integer UNIQUE REFERENCES inbox(id) ON DELETE CASCADE,expires timestamptz NOT NULL
);
