CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workloads JSONB NOT NULL,
    result JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES reports(id) ON DELETE SET NULL,
    email TEXT NOT NULL,
    company TEXT,
    role TEXT,
    spend_band TEXT,
    purpose TEXT NOT NULL DEFAULT 'report'
        CHECK (purpose IN ('report', 'consultation', 'price_alert')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS leads_report_id_idx
    ON leads(report_id);

CREATE TABLE IF NOT EXISTS rate_limits (
    scope TEXT NOT NULL,
    ip_hash TEXT NOT NULL,
    window_start TIMESTAMPTZ NOT NULL,
    request_count INTEGER NOT NULL DEFAULT 1
        CHECK (request_count > 0),
    PRIMARY KEY (scope, ip_hash, window_start)
);

CREATE TABLE IF NOT EXISTS ai_daily_budget (
    budget_day DATE PRIMARY KEY,
    reserved_microusd BIGINT NOT NULL DEFAULT 0
        CHECK (reserved_microusd BETWEEN 0 AND 5000000)
);

CREATE OR REPLACE FUNCTION prompti_take_rate_slot(
    p_scope TEXT,
    p_ip_hash TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
DECLARE
    max_requests INTEGER;
    allowed BOOLEAN;
BEGIN
    max_requests := CASE p_scope
        WHEN 'intake' THEN 3
        WHEN 'lead' THEN 2
        WHEN 'report' THEN 10
        ELSE 0
    END;

    IF max_requests = 0
        OR p_ip_hash IS NULL
        OR p_ip_hash !~ '^[0-9a-f]{64}$'
    THEN
        RETURN FALSE;
    END IF;

    INSERT INTO rate_limits AS r (
        scope, ip_hash, window_start, request_count
    )
    VALUES (
        p_scope,
        p_ip_hash,
        date_trunc('minute', NOW()),
        1
    )
    ON CONFLICT (scope, ip_hash, window_start)
    DO UPDATE SET request_count = r.request_count + 1
    WHERE r.request_count < max_requests
    RETURNING TRUE INTO allowed;

    RETURN COALESCE(allowed, FALSE);
END;
$$;

CREATE OR REPLACE FUNCTION prompti_reserve_ai_budget(
    p_cost_microusd BIGINT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
DECLARE
    allowed BOOLEAN;
BEGIN
    IF p_cost_microusd IS NULL
        OR p_cost_microusd <= 0
        OR p_cost_microusd > 5000000
    THEN
        RETURN FALSE;
    END IF;

    INSERT INTO ai_daily_budget AS b (
        budget_day, reserved_microusd
    )
    VALUES (
        (NOW() AT TIME ZONE 'UTC')::DATE,
        p_cost_microusd
    )
    ON CONFLICT (budget_day)
    DO UPDATE SET reserved_microusd =
        b.reserved_microusd + EXCLUDED.reserved_microusd
    WHERE b.reserved_microusd
        + EXCLUDED.reserved_microusd <= 5000000
    RETURNING TRUE INTO allowed;

    RETURN COALESCE(allowed, FALSE);
END;
$$;