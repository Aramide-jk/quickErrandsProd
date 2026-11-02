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
exports.JournalTransaction = void 0;
const typeorm_1 = require("typeorm");
const journal_posting_entity_1 = require("./journal-posting.entity");
let JournalTransaction = class JournalTransaction {
    id;
    referenceType;
    referenceId;
    description;
    postings;
    createdAt;
};
exports.JournalTransaction = JournalTransaction;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], JournalTransaction.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)("idx_journal_ref"),
    (0, typeorm_1.Column)({ name: "reference_type", type: "varchar", length: 64 }),
    __metadata("design:type", String)
], JournalTransaction.prototype, "referenceType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "reference_id", type: "varchar", length: 128 }),
    __metadata("design:type", String)
], JournalTransaction.prototype, "referenceId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text" }),
    __metadata("design:type", String)
], JournalTransaction.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => journal_posting_entity_1.JournalPosting, (posting) => posting.transaction, { cascade: true }),
    __metadata("design:type", Array)
], JournalTransaction.prototype, "postings", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], JournalTransaction.prototype, "createdAt", void 0);
exports.JournalTransaction = JournalTransaction = __decorate([
    (0, typeorm_1.Entity)("journal_transactions")
], JournalTransaction);
//# sourceMappingURL=journal-transaction.entity.js.map