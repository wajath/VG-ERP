CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

-- 1. Asset Lifecycle Registry (80+ Fleet Units)
CREATE TABLE IF NOT EXISTS assets_fleet (
    asset_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_tag VARCHAR(50) UNIQUE NOT NULL,
    engine_serial_no VARCHAR(100) NOT NULL,
    kva_rating NUMERIC(6,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE', 
    current_run_hours NUMERIC(10,2) NOT NULL DEFAULT 0.0,
    last_major_service_hours NUMERIC(10,2) DEFAULT 0.0,
    next_4000h_service_hours NUMERIC(10,2) DEFAULT 4000.0,
    current_location_lat NUMERIC(9,6),
    current_location_lng NUMERIC(9,6),
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Predictive Maintenance Work Orders
CREATE TABLE IF NOT EXISTS maintenance_work_orders (
    work_order_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_id UUID REFERENCES assets_fleet(asset_id) ON DELETE CASCADE,
    service_type VARCHAR(50) NOT NULL,
    trigger_hour_threshold NUMERIC(10,2) NOT NULL,
    logged_hours_at_trigger NUMERIC(10,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    service_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. TimescaleDB Hypertable for Real-Time & Manual Meter Telemetry
CREATE TABLE IF NOT EXISTS generator_hour_logs (
    log_time TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    asset_id UUID NOT NULL REFERENCES assets_fleet(asset_id),
    recorded_hours NUMERIC(10,2) NOT NULL,
    source VARCHAR(20) NOT NULL,
    photo_evidence_url TEXT
);

SELECT create_hypertable('generator_hour_logs', 'log_time', if_not_exists => TRUE);