"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddHybridCheckoutAndReservations1730480000002 = void 0;
class AddHybridCheckoutAndReservations1730480000002 {
    name = "AddHybridCheckoutAndReservations1730480000002";
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE vendors 
      ADD COLUMN IF NOT EXISTS auto_accept_orders BOOLEAN NOT NULL DEFAULT FALSE;

      ALTER TABLE catalog_items 
      ADD COLUMN IF NOT EXISTS stock INT DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS reserved_stock INT NOT NULL DEFAULT 0;

      ALTER TABLE orders 
      ADD COLUMN IF NOT EXISTS checkout_mode VARCHAR(16) NOT NULL DEFAULT 'MANUAL',
      ADD COLUMN IF NOT EXISTS tip_kobo BIGINT NOT NULL DEFAULT 0;

      CREATE TABLE IF NOT EXISTS inventory_reservations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        catalog_item_id UUID NOT NULL REFERENCES catalog_items(id) ON DELETE RESTRICT,
        quantity INT NOT NULL CHECK (quantity > 0),
        reserved_until TIMESTAMPTZ NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_inventory_reservations_until ON inventory_reservations(reserved_until);
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      DROP TABLE IF EXISTS inventory_reservations CASCADE;
      ALTER TABLE orders DROP COLUMN IF EXISTS tip_kobo, DROP COLUMN IF EXISTS checkout_mode;
      ALTER TABLE catalog_items DROP COLUMN IF EXISTS reserved_stock, DROP COLUMN IF EXISTS stock;
      ALTER TABLE vendors DROP COLUMN IF EXISTS auto_accept_orders;
    `);
    }
}
exports.AddHybridCheckoutAndReservations1730480000002 = AddHybridCheckoutAndReservations1730480000002;
//# sourceMappingURL=1730480000002-AddHybridCheckoutAndReservations.js.map