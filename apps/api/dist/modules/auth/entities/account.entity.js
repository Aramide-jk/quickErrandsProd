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
exports.Account = void 0;
const typeorm_1 = require("typeorm");
const account_role_entity_1 = require("./account-role.entity");
let Account = class Account {
    id;
    email;
    phone;
    passwordHash;
    fullName;
    isActive;
    isPhoneVerified;
    isEmailVerified;
    createdAt;
    updatedAt;
    roles;
};
exports.Account = Account;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Account.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 255, unique: true }),
    __metadata("design:type", String)
], Account.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 32, unique: true }),
    __metadata("design:type", String)
], Account.prototype, "phone", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "password_hash", type: "varchar", length: 255 }),
    __metadata("design:type", String)
], Account.prototype, "passwordHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "full_name", type: "varchar", length: 255 }),
    __metadata("design:type", String)
], Account.prototype, "fullName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_active", type: "boolean", default: true }),
    __metadata("design:type", Boolean)
], Account.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_phone_verified", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], Account.prototype, "isPhoneVerified", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_email_verified", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], Account.prototype, "isEmailVerified", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], Account.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], Account.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => account_role_entity_1.AccountRole, (role) => role.account),
    __metadata("design:type", Array)
], Account.prototype, "roles", void 0);
exports.Account = Account = __decorate([
    (0, typeorm_1.Entity)("accounts")
], Account);
//# sourceMappingURL=account.entity.js.map