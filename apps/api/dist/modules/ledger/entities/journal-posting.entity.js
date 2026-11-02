"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JournalPosting = exports.EntryType = void 0;
const typeorm_1 = require("typeorm");
const journal_transaction_entity_1 = require("./journal-transaction.entity");
const ledger_account_entity_1 = require("./ledger-account.entity");
var EntryType;
(function (EntryType) {
    EntryType["DEBIT"] = "DEBIT";
    EntryType["CREDIT"] = "CREDIT";
})(EntryType || (exports.EntryType = EntryType = {}));
let JournalPosting = class JournalPosting {
    id;
    transactionId;
    accountId;
    entryType;
    amountKobo;
    currency;
    transaction;
    account;
    createdAt;
};
exports.JournalPosting = JournalPosting;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], JournalPosting.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)("idx_posting_transaction"),
    (0, typeorm_1.Column)({ name: "transaction_id", type: "uuid" }),
    __metadata("design:type", String)
], JournalPosting.prototype, "transactionId", void 0);
__decorate([
    (0, typeorm_1.Index)("idx_posting_account"),
    (0, typeorm_1.Column)({ name: "account_id", type: "uuid" }),
    __metadata("design:type", String)
], JournalPosting.prototype, "accountId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: "entry_type",
        type: "varchar",
        length: 16,
    }),
    __metadata("design:type", String)
], JournalPosting.prototype, "entryType", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: "amount_kobo",
        type: "bigint",
        transformer: {
            to: (v) => v,
            from: (v) => Number(v),
        },
    }),
    __metadata("design:type", Number)
], JournalPosting.prototype, "amountKobo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 3, default: "NGN" }),
    __metadata("design:type", String)
], JournalPosting.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => journal_transaction_entity_1.JournalTransaction, (tx) => tx.postings, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "transaction_id" }),
    __metadata("design:type", journal_transaction_entity_1.JournalTransaction)
], JournalPosting.prototype, "transaction", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ledger_account_entity_1.LedgerAccount, { onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "account_id" }),
    __metadata("design:type", ledger_account_entity_1.LedgerAccount)
], JournalPosting.prototype, "account", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], JournalPosting.prototype, "createdAt", void 0);
exports.JournalPosting = JournalPosting = __decorate([
    (0, typeorm_1.Entity)("journal_postings")
], JournalPosting);
//# sourceMappingURL=journal-posting.entity.js.map