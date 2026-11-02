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
exports.RunnerPresence = void 0;
const typeorm_1 = require("typeorm");
const runner_profile_entity_1 = require("./runner-profile.entity");
let RunnerPresence = class RunnerPresence {
    runnerId;
    location;
    accuracyMeters;
    isOnline;
    currentJobId;
    lastSeenAt;
    runner;
};
exports.RunnerPresence = RunnerPresence;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: "runner_id", type: "uuid" }),
    __metadata("design:type", String)
], RunnerPresence.prototype, "runnerId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "geometry",
        spatialFeatureType: "Point",
        srid: 4326,
    }),
    __metadata("design:type", Object)
], RunnerPresence.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "accuracy_meters", type: "numeric", precision: 6, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], RunnerPresence.prototype, "accuracyMeters", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_online", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], RunnerPresence.prototype, "isOnline", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "current_job_id", type: "uuid", nullable: true }),
    __metadata("design:type", String)
], RunnerPresence.prototype, "currentJobId", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "last_seen_at" }),
    __metadata("design:type", Date)
], RunnerPresence.prototype, "lastSeenAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => runner_profile_entity_1.RunnerProfile, (runner) => runner.presence, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "runner_id" }),
    __metadata("design:type", runner_profile_entity_1.RunnerProfile)
], RunnerPresence.prototype, "runner", void 0);
exports.RunnerPresence = RunnerPresence = __decorate([
    (0, typeorm_1.Entity)("runner_presence")
], RunnerPresence);
//# sourceMappingURL=runner-presence.entity.js.map