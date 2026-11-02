"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddDoubleEntryLedger1730480000003 = void 0;
class AddDoubleEntryLedger1730480000003 {
    name = "AddDoubleEntryLedger1730480000003";
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS ledger_accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        account_type VARCHAR(64) NOT NULL,
        owner_id UUID,
        currency VARCHAR(3) NOT NULL DEFAULT 'NGN',
        balance_kobo BIGINT NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_ledger_account_type ON ledger_accounts(account_type);
      CREATE INDEX IF NOT EXISTS idx_ledger_account_owner ON ledger_accounts(owner_id);
    `);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS journal_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        reference_type VARCHAR(64) NOT NULL,
        reference_id VARCHAR(128) NOT NULL,
        description TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_journal_ref ON journal_transactions(reference_type, reference_id);
    `);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS journal_postings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        transaction_id UUID NOT NULL REFERENCES journal_transactions(id) ON DELETE CASCADE,
        account_id UUID NOT NULL REFERENCES ledger_accounts(id) ON DELETE RESTRICT,
        entry_type VARCHAR(16) NOT NULL,
        amount_kobo BIGINT NOT NULL CHECK (amount_kobo > 0),
        currency VARCHAR(3) NOT NULL DEFAULT 'NGN',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_posting_transaction ON journal_postings(transaction_id);
      CREATE INDEX IF NOT EXISTS idx_posting_account ON journal_postings(account_id);
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP TABLE IF EXISTS journal_postings CASCADE;`);
        await queryRunner.query(`DROP TABLE IF EXISTS journal_transactions CASCADE;`);
        await queryRunner.query(`DROP TABLE IF EXISTS ledger_accounts CASCADE;`);
    }
}
exports.AddDoubleEntryLedger1730480000003 = AddDoubleEntryLedger1730480000003;
//# sourceMappingURL=1730480000003-AddDoubleEntryLedger.js.map