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
ALTER TABLE bx_sas_tests ALTER COLUMN external_id DROP NOT NULL;
ALTER TABLE bx_sas_tests ADD COLUMN IF NOT EXISTS created timestamptz DEFAULT now();
ALTER TABLE bx_sas_tests ADD COLUMN IF NOT EXISTS checked timestamptz;
ALTER TABLE bx_sas_tests ADD COLUMN IF NOT EXISTS reserved integer NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS held integer NOT NULL DEFAULT 0 CHECK(held>=0 AND held<=balance);
CREATE INDEX IF NOT EXISTS bx_sas_recent ON bx_sas_tests(created DESC);
CREATE TABLE IF NOT EXISTS bx_reserve(singleton boolean PRIMARY KEY CHECK(singleton),balance integer NOT NULL CHECK(balance BETWEEN 0 AND 25000));
INSERT INTO bx_reserve SELECT true,least(25000,coalesce(sum(fee),0)) FROM bx_pools ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS bx_funding(cycle integer PRIMARY KEY,solo boolean NOT NULL,stakes bigint NOT NULL,paid bigint NOT NULL,
 before_amount integer NOT NULL,after_amount integer NOT NULL CHECK(after_amount BETWEEN 0 AND 25000),
 CHECK(after_amount=least(25000,before_amount+stakes-paid)),CHECK(NOT solo OR (before_amount>=stakes/2 AND paid*10 IN(stakes,stakes*15))));
CREATE OR REPLACE VIEW bx_admin_cycles AS
 SELECT p.*,false AS solo,f.after_amount,f.after_amount-f.before_amount reserve_change FROM bx_pools p LEFT JOIN bx_funding f USING(cycle)
 UNION ALL SELECT cycle,1,stakes,paid,0::bigint,false,true,after_amount,after_amount-before_amount FROM bx_funding WHERE solo;
CREATE OR REPLACE VIEW bx_reconciliation AS
 SELECT t.name,t.ref,t.external_id,t.created,t.checked,t.params::jsonb->>0 kind,(t.params::jsonb->>1)::int amount,t.params::jsonb->>2 network,t.status,t.reserved,r.id request_id,
 CASE WHEN t.status='SUCCESS' AND r.id IS NOT NULL AND r.status='Validée' AND r.provider='SasPay sandbox' AND r.amount=(t.params::jsonb->>1)::int AND r.kind=t.params::jsonb->>0 THEN 'Concordant'
 WHEN r.id IS NOT NULL OR t.status IN ('SUCCESS','MISMATCH') THEN 'Écart'
 WHEN t.status IN ('INIT','PENDING') THEN 'En attente' ELSE 'Sans mouvement' END result
 FROM bx_sas_tests t LEFT JOIN requests r ON r.name=t.name AND r.ref=t.ref
 UNION ALL SELECT r.name,r.ref,NULL,to_timestamp(r.created/1000.0),NULL,r.kind,r.amount,NULL,NULL,0,r.id,'Écart'
 FROM requests r WHERE provider='SasPay sandbox' AND NOT EXISTS (SELECT FROM bx_sas_tests t WHERE t.name=r.name AND t.ref=r.ref);
