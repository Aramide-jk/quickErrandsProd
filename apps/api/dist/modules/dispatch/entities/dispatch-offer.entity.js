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
exports.DispatchOffer = exports.OfferStatus = void 0;
const typeorm_1 = require("typeorm");
const fulfillment_job_entity_1 = require("./fulfillment-job.entity");
const runner_profile_entity_1 = require("../../runners/entities/runner-profile.entity");
var OfferStatus;
(function (OfferStatus) {
    OfferStatus["OFFERED"] = "OFFERED";
    OfferStatus["ACCEPTED"] = "ACCEPTED";
    OfferStatus["REJECTED"] = "REJECTED";
    OfferStatus["EXPIRED"] = "EXPIRED";
})(OfferStatus || (exports.OfferStatus = OfferStatus = {}));
let DispatchOffer = class DispatchOffer {
    id;
    jobId;
    runnerId;
    status;
    expiresAt;
    createdAt;
    job;
    runner;
};
exports.DispatchOffer = DispatchOffer;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], DispatchOffer.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "job_id", type: "uuid" }),
    __metadata("design:type", String)
], DispatchOffer.prototype, "jobId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "runner_id", type: "uuid" }),
    __metadata("design:type", String)
], DispatchOffer.prototype, "runnerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 32, default: OfferStatus.OFFERED }),
    __metadata("design:type", String)
], DispatchOffer.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "expires_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], DispatchOffer.prototype, "expiresAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], DispatchOffer.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => fulfillment_job_entity_1.FulfillmentJob, (job) => job.offers, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "job_id" }),
    __metadata("design:type", fulfillment_job_entity_1.FulfillmentJob)
], DispatchOffer.prototype, "job", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => runner_profile_entity_1.RunnerProfile, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "runner_id" }),
    __metadata("design:type", runner_profile_entity_1.RunnerProfile)
], DispatchOffer.prototype, "runner", void 0);
exports.DispatchOffer = DispatchOffer = __decorate([
    (0, typeorm_1.Entity)("dispatch_offers")
], DispatchOffer);
//# sourceMappingURL=dispatch-offer.entity.js.map