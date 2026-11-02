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
exports.RunnerProfile = exports.RunnerStatus = exports.VehicleType = void 0;
const typeorm_1 = require("typeorm");
const account_entity_1 = require("../../auth/entities/account.entity");
const runner_presence_entity_1 = require("./runner-presence.entity");
var VehicleType;
(function (VehicleType) {
    VehicleType["BICYCLE"] = "BICYCLE";
    VehicleType["MOTORCYCLE"] = "MOTORCYCLE";
    VehicleType["CAR"] = "CAR";
    VehicleType["WALKER"] = "WALKER";
})(VehicleType || (exports.VehicleType = VehicleType = {}));
var RunnerStatus;
(function (RunnerStatus) {
    RunnerStatus["PENDING_REVIEW"] = "PENDING_REVIEW";
    RunnerStatus["APPROVED"] = "APPROVED";
    RunnerStatus["SUSPENDED"] = "SUSPENDED";
    RunnerStatus["REJECTED"] = "REJECTED";
})(RunnerStatus || (exports.RunnerStatus = RunnerStatus = {}));
let RunnerProfile = class RunnerProfile {
    id;
    accountId;
    campusId;
    vehicleType;
    isVerified;
    isGasEligible;
    gasEligibilityApprovedBy;
    gasEligibilityApprovedAt;
    studentIdUrl;
    nationalIdUrl;
    status;
    presence;
    account;
    createdAt;
    updatedAt;
};
exports.RunnerProfile = RunnerProfile;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], RunnerProfile.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "account_id", type: "uuid", unique: true }),
    __metadata("design:type", String)
], RunnerProfile.prototype, "accountId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "campus_id", type: "uuid" }),
    __metadata("design:type", String)
], RunnerProfile.prototype, "campusId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "vehicle_type", type: "varchar", length: 32 }),
    __metadata("design:type", String)
], RunnerProfile.prototype, "vehicleType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_verified", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], RunnerProfile.prototype, "isVerified", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_gas_eligible", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], RunnerProfile.prototype, "isGasEligible", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "gas_eligibility_approved_by", type: "uuid", nullable: true }),
    __metadata("design:type", String)
], RunnerProfile.prototype, "gasEligibilityApprovedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "gas_eligibility_approved_at", type: "timestamptz", nullable: true }),
    __metadata("design:type", Date)
], RunnerProfile.prototype, "gasEligibilityApprovedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "student_id_url", type: "text" }),
    __metadata("design:type", String)
], RunnerProfile.prototype, "studentIdUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "national_id_url", type: "text", nullable: true }),
    __metadata("design:type", String)
], RunnerProfile.prototype, "nationalIdUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 32, default: RunnerStatus.PENDING_REVIEW }),
    __metadata("design:type", String)
], RunnerProfile.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => runner_presence_entity_1.RunnerPresence, (presence) => presence.runner, { cascade: true }),
    __metadata("design:type", runner_presence_entity_1.RunnerPresence)
], RunnerProfile.prototype, "presence", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => account_entity_1.Account),
    (0, typeorm_1.JoinColumn)({ name: "account_id" }),
    __metadata("design:type", account_entity_1.Account)
], RunnerProfile.prototype, "account", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], RunnerProfile.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at" }),
    __metadata("design:type", Date)
], RunnerProfile.prototype, "updatedAt", void 0);
exports.RunnerProfile = RunnerProfile = __decorate([
    (0, typeorm_1.Entity)("runner_profiles")
], RunnerProfile);
//# sourceMappingURL=runner-profile.entity.js.map