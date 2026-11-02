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
exports.LedgerAccount = exports.LedgerAccountType = void 0;
const typeorm_1 = require("typeorm");
var LedgerAccountType;
(function (LedgerAccountType) {
    LedgerAccountType["CASH_GATEWAY_RECEIVABLE"] = "CASH_GATEWAY_RECEIVABLE";
    LedgerAccountType["VENDOR_PAYABLE"] = "VENDOR_PAYABLE";
    LedgerAccountType["RUNNER_PAYABLE"] = "RUNNER_PAYABLE";
    LedgerAccountType["PLATFORM_REVENUE"] = "PLATFORM_REVENUE";
    LedgerAccountType["BUYER_ESCROW"] = "BUYER_ESCROW";
})(LedgerAccountType || (exports.LedgerAccountType = LedgerAccountType = {}));
let LedgerAccount = class LedgerAccount {
    id;
    accountType;
    ownerId;
    currency;
    balanceKobo;
    createdAt;
    updatedAt;
};
exports.LedgerAccount = LedgerAccount;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], LedgerAccount.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)("idx_ledger_account_type"),
    (0, typeorm_1.Column)({
        name: "account_type",
        type: "varchar",
        length: 64,
    }),
    __metadata("design:type", String)
], LedgerAccount.prototype, "accountType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "owner_id", type: "uuid", nullable: true }),
    __metadata("design:type", String)
], LedgerAccount.prototype, "ownerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 3, default: "NGN" }),
    __metadata("design:type", String)
], LedgerAccount.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: "balance_kobo",
        type: "bigint",
        default: 0,
        transformer: {
            to: (v) => v,
            from: (v) => Number(v),
        },
    }),
    __metadata("design:type", Number)
], LedgerAccount.prototype, "balanceKobo", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], LedgerAccount.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at" }),
    __metadata("design:type", Date)
], LedgerAccount.prototype, "updatedAt", void 0);
exports.LedgerAccount = LedgerAccount = __decorate([
    (0, typeorm_1.Entity)("ledger_accounts")
], LedgerAccount);
//# sourceMappingURL=ledger-account.entity.js.map