-- Run after 001_initial.sql.
ALTER TABLE leads
    ADD COLUMN IF NOT EXISTS delivery_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (delivery_status IN ('pending', 'accepted', 'skipped', 'failed'));

CREATE UNIQUE INDEX IF NOT EXISTS leads_report_email_purpose_idx
    ON leads(report_id, email, purpose);

CREATE TABLE IF NOT EXISTS email_daily_budget (
    budget_day DATE PRIMARY KEY,
    attempt_count INTEGER NOT NULL CHECK (attempt_count BETWEEN 1 AND 25)
);

CREATE TABLE IF NOT EXISTS email_recipient_daily (
    budget_day DATE NOT NULL,
    recipient_hash TEXT NOT NULL,
    attempt_count INTEGER NOT NULL CHECK (attempt_count BETWEEN 1 AND 2),
    PRIMARY KEY (budget_day, recipient_hash)
);

-- Conservative global and recipient quotas. Never refund attempted deliveries.
CREATE OR REPLACE FUNCTION prompti_reserve_email(p_recipient_hash TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql AS $$
DECLARE
    utc_day DATE := (NOW() AT TIME ZONE 'UTC')::DATE;
    allowed BOOLEAN;
BEGIN
    IF p_recipient_hash IS NULL OR p_recipient_hash !~ '^[0-9a-f]{64}$' THEN
        RETURN FALSE;
    END IF;

    INSERT INTO email_recipient_daily AS r (budget_day, recipient_hash, attempt_count)
    VALUES (utc_day, p_recipient_hash, 1)
    ON CONFLICT (budget_day, recipient_hash)
    DO UPDATE SET attempt_count = r.attempt_count + 1
    WHERE r.attempt_count < 2
    RETURNING TRUE INTO allowed;

    IF NOT COALESCE(allowed, FALSE) THEN RETURN FALSE; END IF;
    allowed := FALSE;

    INSERT INTO email_daily_budget AS b (budget_day, attempt_count)
    VALUES (utc_day, 1)
    ON CONFLICT (budget_day)
    DO UPDATE SET attempt_count = b.attempt_count + 1
    WHERE b.attempt_count < 25
    RETURNING TRUE INTO allowed;

    RETURN COALESCE(allowed, FALSE);
END;
$$;
