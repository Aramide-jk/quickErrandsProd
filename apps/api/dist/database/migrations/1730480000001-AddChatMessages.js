"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddChatMessages1730480000001 = void 0;
class AddChatMessages1730480000001 {
    name = "AddChatMessages1730480000001";
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        sender_id UUID NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
        message_text TEXT NOT NULL,
        attachment_url TEXT,
        is_read BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_chat_messages_order ON chat_messages(order_id, created_at ASC);
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP TABLE IF EXISTS chat_messages CASCADE;`);
    }
}
exports.AddChatMessages1730480000001 = AddChatMessages1730480000001;
//# sourceMappingURL=1730480000001-AddChatMessages.js.map