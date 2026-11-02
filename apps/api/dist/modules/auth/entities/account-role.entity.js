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
exports.AccountRole = exports.AccountRoleType = void 0;
const typeorm_1 = require("typeorm");
const account_entity_1 = require("./account.entity");
var AccountRoleType;
(function (AccountRoleType) {
    AccountRoleType["BUYER"] = "BUYER";
    AccountRoleType["RUNNER"] = "RUNNER";
    AccountRoleType["VENDOR_OWNER"] = "VENDOR_OWNER";
    AccountRoleType["VENDOR_STAFF"] = "VENDOR_STAFF";
    AccountRoleType["SUPER_ADMIN"] = "SUPER_ADMIN";
})(AccountRoleType || (exports.AccountRoleType = AccountRoleType = {}));
let AccountRole = class AccountRole {
    id;
    accountId;
    role;
    grantedAt;
    grantedBy;
    account;
};
exports.AccountRole = AccountRole;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], AccountRole.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "account_id", type: "uuid" }),
    __metadata("design:type", String)
], AccountRole.prototype, "accountId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "enum",
        enum: AccountRoleType,
        default: AccountRoleType.BUYER,
    }),
    __metadata("design:type", String)
], AccountRole.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "granted_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], AccountRole.prototype, "grantedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "granted_by", type: "uuid", nullable: true }),
    __metadata("design:type", String)
], AccountRole.prototype, "grantedBy", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, (account) => account.roles, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "account_id" }),
    __metadata("design:type", account_entity_1.Account)
], AccountRole.prototype, "account", void 0);
exports.AccountRole = AccountRole = __decorate([
    (0, typeorm_1.Entity)("account_roles"),
    (0, typeorm_1.Unique)(["accountId", "role"])
], AccountRole);
//# sourceMappingURL=account-role.entity.js.map