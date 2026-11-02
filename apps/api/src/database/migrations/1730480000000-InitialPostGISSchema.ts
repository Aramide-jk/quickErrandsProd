import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialPostGISSchema1730480000000 implements MigrationInterface {
  name = "InitialPostGISSchema1730480000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Extensions
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "postgis";`);

    // 2. Enums
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE account_role_enum AS ENUM ('BUYER', 'RUNNER', 'VENDOR_OWNER', 'VENDOR_STAFF', 'SUPER_ADMIN');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE order_status_enum AS ENUM (
          'DRAFT', 'SUBMITTED', 'AWAITING_PAYMENT', 'CONFIRMED',
          'PREPARING', 'READY_FOR_PICKUP', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // 3. Accounts & Roles
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(32) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        is_phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
        is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS account_roles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        role account_role_enum NOT NULL,
        granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        granted_by UUID REFERENCES accounts(id),
        CONSTRAINT uq_account_role UNIQUE (account_id, role)
      );
      CREATE INDEX IF NOT EXISTS idx_account_roles_account ON account_roles(account_id);
    `);

    // 4. Campuses & Service Zones (PostGIS Polygons)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS campuses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(128) NOT NULL,
        code VARCHAR(32) UNIQUE NOT NULL,
        boundary GEOMETRY(Polygon, 4326) NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_campuses_boundary ON campuses USING GIST (boundary);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS service_zones (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
        name VARCHAR(128) NOT NULL,
        service_type VARCHAR(64) NOT NULL,
        boundary GEOMETRY(Polygon, 4326) NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_service_zones_boundary ON service_zones USING GIST (boundary);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS saved_locations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        label VARCHAR(64) NOT NULL,
        campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
        address_text TEXT NOT NULL,
        location GEOMETRY(Point, 4326) NOT NULL,
        access_notes TEXT,
        is_default BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_saved_locations_point ON saved_locations USING GIST (location);
      CREATE INDEX IF NOT EXISTS idx_saved_locations_account ON saved_locations(account_id);
    `);

    // 5. Vendors, Catalogs & Operating Hours
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS vendors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        owner_id UUID NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
        campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        category VARCHAR(64) NOT NULL,
        description TEXT,
        logo_url TEXT,
        banner_url TEXT,
        location GEOMETRY(Point, 4326) NOT NULL,
        address_text TEXT NOT NULL,
        phone VARCHAR(32) NOT NULL,
        is_verified BOOLEAN NOT NULL DEFAULT FALSE,
        is_open BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_vendors_location ON vendors USING GIST (location);
      CREATE INDEX IF NOT EXISTS idx_vendors_campus_category ON vendors(campus_id, category);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS vendor_hours (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
        day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
        open_time TIME NOT NULL,
        close_time TIME NOT NULL,
        is_closed BOOLEAN NOT NULL DEFAULT FALSE,
        CONSTRAINT uq_vendor_day UNIQUE (vendor_id, day_of_week)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price_kobo BIGINT NOT NULL CHECK (price_kobo >= 0),
        is_available BOOLEAN NOT NULL DEFAULT TRUE,
        image_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_catalog_items_vendor ON catalog_items(vendor_id, is_available);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog_option_groups (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        catalog_item_id UUID NOT NULL REFERENCES catalog_items(id) ON DELETE CASCADE,
        name VARCHAR(128) NOT NULL,
        min_selectable INT NOT NULL DEFAULT 0,
        max_selectable INT NOT NULL DEFAULT 1
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog_options (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        group_id UUID NOT NULL REFERENCES catalog_option_groups(id) ON DELETE CASCADE,
        name VARCHAR(128) NOT NULL,
        price_delta_kobo BIGINT NOT NULL DEFAULT 0 CHECK (price_delta_kobo >= 0),
        is_available BOOLEAN NOT NULL DEFAULT TRUE
      );
    `);

    // 6. Runner Profiles & Presence (with Cooking Gas safety gate)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS runner_profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id UUID UNIQUE NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
        campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
        vehicle_type VARCHAR(32) NOT NULL,
        is_verified BOOLEAN NOT NULL DEFAULT FALSE,
        is_gas_eligible BOOLEAN NOT NULL DEFAULT FALSE,
        gas_eligibility_approved_by UUID REFERENCES accounts(id),
        gas_eligibility_approved_at TIMESTAMPTZ,
        student_id_url TEXT NOT NULL,
        national_id_url TEXT,
        status VARCHAR(32) NOT NULL DEFAULT 'PENDING_REVIEW',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS runner_presence (
        runner_id UUID PRIMARY KEY REFERENCES runner_profiles(id) ON DELETE CASCADE,
        location GEOMETRY(Point, 4326) NOT NULL,
        accuracy_meters NUMERIC(6, 2),
        is_online BOOLEAN NOT NULL DEFAULT FALSE,
        current_job_id UUID,
        last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_runner_presence_point ON runner_presence USING GIST (location) WHERE is_online = TRUE;
    `);

    // 7. Orders, Snapshots & Service Details
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_number VARCHAR(32) UNIQUE NOT NULL,
        buyer_id UUID NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
        vendor_id UUID REFERENCES vendors(id) ON DELETE RESTRICT,
        service_type VARCHAR(64) NOT NULL,
        status order_status_enum NOT NULL DEFAULT 'SUBMITTED',
        fulfillment_mode VARCHAR(32) NOT NULL DEFAULT 'DELIVERY',
        campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
        pickup_address_text TEXT NOT NULL,
        dropoff_address_text TEXT NOT NULL,
        pickup_location GEOMETRY(Point, 4326) NOT NULL,
        dropoff_location GEOMETRY(Point, 4326) NOT NULL,
        scheduled_window_start TIMESTAMPTZ,
        scheduled_window_end TIMESTAMPTZ,
        subtotal_kobo BIGINT NOT NULL CHECK (subtotal_kobo >= 0),
        delivery_fee_kobo BIGINT NOT NULL CHECK (delivery_fee_kobo >= 0),
        service_fee_kobo BIGINT NOT NULL CHECK (service_fee_kobo >= 0),
        packaging_fee_kobo BIGINT NOT NULL DEFAULT 0 CHECK (packaging_fee_kobo >= 0),
        total_kobo BIGINT NOT NULL CHECK (total_kobo >= 0),
        currency VARCHAR(3) NOT NULL DEFAULT 'NGN',
        cancel_reason TEXT,
        version INT NOT NULL DEFAULT 1,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_orders_vendor ON orders(vendor_id, status) WHERE vendor_id IS NOT NULL;
      CREATE INDEX IF NOT EXISTS idx_orders_campus_status ON orders(campus_id, status);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS order_line_snapshots (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        catalog_item_id UUID,
        name VARCHAR(255) NOT NULL,
        unit_price_kobo BIGINT NOT NULL,
        quantity INT NOT NULL CHECK (quantity > 0),
        total_price_kobo BIGINT NOT NULL,
        options_snapshot JSONB NOT NULL DEFAULT '[]'
      );
      CREATE INDEX IF NOT EXISTS idx_order_lines_order ON order_line_snapshots(order_id);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS order_service_details (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        service_type VARCHAR(64) NOT NULL,
        details JSONB NOT NULL
      );
    `);

    // 8. Fulfillment, Dispatch & Single-Winner Assignment
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS fulfillment_jobs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        status VARCHAR(32) NOT NULL DEFAULT 'DISPATCH_PENDING',
        requires_gas_capability BOOLEAN NOT NULL DEFAULT FALSE,
        pickup_pin_hash VARCHAR(255),
        delivery_pin_hash VARCHAR(255),
        version INT NOT NULL DEFAULT 1,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS dispatch_offers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        job_id UUID NOT NULL REFERENCES fulfillment_jobs(id) ON DELETE CASCADE,
        runner_id UUID NOT NULL REFERENCES runner_profiles(id) ON DELETE CASCADE,
        status VARCHAR(32) NOT NULL DEFAULT 'OFFERED',
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_dispatch_offers_runner ON dispatch_offers(runner_id, status);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS runner_assignments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        job_id UUID NOT NULL REFERENCES fulfillment_jobs(id) ON DELETE RESTRICT,
        runner_id UUID NOT NULL REFERENCES runner_profiles(id) ON DELETE RESTRICT,
        status VARCHAR(32) NOT NULL DEFAULT 'PROVISIONAL',
        assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        completed_at TIMESTAMPTZ
      );
      CREATE UNIQUE INDEX IF NOT EXISTS idx_runner_assignment_single_winner 
      ON runner_assignments (job_id) 
      WHERE status IN ('PROVISIONAL', 'ACCEPTED');
    `);

    // 9. Outbox & Audit Logs
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS outbox_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        event_type VARCHAR(128) NOT NULL,
        aggregate_type VARCHAR(64) NOT NULL,
        aggregate_id UUID NOT NULL,
        payload JSONB NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
        retry_count INT NOT NULL DEFAULT 0,
        scheduled_for TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        processed_at TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_outbox_pending ON outbox_messages(status, scheduled_for) WHERE status = 'PENDING';
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        actor_id UUID REFERENCES accounts(id),
        actor_role VARCHAR(64) NOT NULL,
        action VARCHAR(128) NOT NULL,
        resource_type VARCHAR(64) NOT NULL,
        resource_id VARCHAR(128) NOT NULL,
        before_state JSONB,
        after_state JSONB,
        ip_address VARCHAR(45),
        user_agent TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id, created_at DESC);
    `);

    // 10. Payment-Ready Contracts (Deferred Execution)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS payment_intents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
        amount_kobo BIGINT NOT NULL CHECK (amount_kobo > 0),
        currency VARCHAR(3) NOT NULL DEFAULT 'NGN',
        status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
        provider VARCHAR(32) NOT NULL DEFAULT 'SIMULATED',
        provider_reference VARCHAR(255) UNIQUE,
        simulation_mode BOOLEAN NOT NULL DEFAULT FALSE,
        idempotency_key VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_payment_intents_order ON payment_intents(order_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS payment_intents CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS audit_logs CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS outbox_messages CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS runner_assignments CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS dispatch_offers CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS fulfillment_jobs CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS order_service_details CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS order_line_snapshots CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS orders CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS runner_presence CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS runner_profiles CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS catalog_options CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS catalog_option_groups CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS catalog_items CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS vendor_hours CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS vendors CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS saved_locations CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS service_zones CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS campuses CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS account_roles CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS accounts CASCADE;`);
    await queryRunner.query(`DROP TYPE IF EXISTS order_status_enum CASCADE;`);
    await queryRunner.query(`DROP TYPE IF EXISTS account_role_enum CASCADE;`);
  }
}
