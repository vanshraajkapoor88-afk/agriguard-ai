CREATE TABLE IF NOT EXISTS agriguard_schema_versions (
    version integer PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS agriguard_scans (
    owner_uid varchar(128) NOT NULL,
    id varchar(80) NOT NULL,
    payload jsonb NOT NULL,
    saved_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (owner_uid, id)
);
INSERT INTO agriguard_schema_versions(version) VALUES (1) ON CONFLICT DO NOTHING;
