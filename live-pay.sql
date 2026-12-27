CREATE TABLE IF NOT EXISTS bx_live_orders(
 ref uuid PRIMARY KEY, name text NOT NULL REFERENCES users(name), kind text NOT NULL CHECK(kind IN ('Dépôt','Retrait')),
 amount integer NOT NULL CHECK(amount BETWEEN 1000 AND 50000), network text NOT NULL CHECK(network IN ('orange_bf','moov_bf')),
 phone text NOT NULL CHECK(phone ~ '^[0-9]{8}$'), external_id uuid UNIQUE,
 status text NOT NULL DEFAULT 'NEW' CHECK(status IN ('NEW','SENDING','PENDING','REVIEW','SUCCESS','FAILED','EXPIRED','CANCELLED')),
 created timestamptz NOT NULL DEFAULT now(), checked timestamptz,
 CHECK(status NOT IN ('SUCCESS','PENDING') OR external_id IS NOT NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS bx_live_open ON bx_live_orders(name,kind) WHERE status IN ('NEW','SENDING','PENDING','REVIEW');
REVOKE ALL ON bx_live_orders FROM PUBLIC;
