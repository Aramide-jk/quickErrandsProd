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
exports.RunnerAssignment = exports.AssignmentStatus = void 0;
const typeorm_1 = require("typeorm");
const fulfillment_job_entity_1 = require("./fulfillment-job.entity");
const runner_profile_entity_1 = require("../../runners/entities/runner-profile.entity");
var AssignmentStatus;
(function (AssignmentStatus) {
    AssignmentStatus["PROVISIONAL"] = "PROVISIONAL";
    AssignmentStatus["ACCEPTED"] = "ACCEPTED";
    AssignmentStatus["COMPLETED"] = "COMPLETED";
    AssignmentStatus["UNASSIGNED"] = "UNASSIGNED";
})(AssignmentStatus || (exports.AssignmentStatus = AssignmentStatus = {}));
let RunnerAssignment = class RunnerAssignment {
    id;
    jobId;
    runnerId;
    status;
    assignedAt;
    completedAt;
    job;
    runner;
};
exports.RunnerAssignment = RunnerAssignment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], RunnerAssignment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "job_id", type: "uuid" }),
    __metadata("design:type", String)
], RunnerAssignment.prototype, "jobId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "runner_id", type: "uuid" }),
    __metadata("design:type", String)
], RunnerAssignment.prototype, "runnerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 32, default: AssignmentStatus.ACCEPTED }),
    __metadata("design:type", String)
], RunnerAssignment.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "assigned_at" }),
    __metadata("design:type", Date)
], RunnerAssignment.prototype, "assignedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "completed_at", type: "timestamptz", nullable: true }),
    __metadata("design:type", Date)
], RunnerAssignment.prototype, "completedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => fulfillment_job_entity_1.FulfillmentJob, (job) => job.assignments, { onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "job_id" }),
    __metadata("design:type", fulfillment_job_entity_1.FulfillmentJob)
], RunnerAssignment.prototype, "job", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => runner_profile_entity_1.RunnerProfile, { onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "runner_id" }),
    __metadata("design:type", runner_profile_entity_1.RunnerProfile)
], RunnerAssignment.prototype, "runner", void 0);
exports.RunnerAssignment = RunnerAssignment = __decorate([
    (0, typeorm_1.Entity)("runner_assignments")
], RunnerAssignment);
//# sourceMappingURL=runner-assignment.entity.js.map