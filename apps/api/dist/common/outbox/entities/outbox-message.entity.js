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
exports.OutboxMessage = void 0;
const typeorm_1 = require("typeorm");
let OutboxMessage = class OutboxMessage {
    id;
    eventType;
    aggregateType;
    aggregateId;
    payload;
    status;
    retryCount;
    scheduledFor;
    createdAt;
    processedAt;
};
exports.OutboxMessage = OutboxMessage;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], OutboxMessage.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "event_type", type: "varchar", length: 128 }),
    __metadata("design:type", String)
], OutboxMessage.prototype, "eventType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "aggregate_type", type: "varchar", length: 64 }),
    __metadata("design:type", String)
], OutboxMessage.prototype, "aggregateType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "aggregate_id", type: "uuid" }),
    __metadata("design:type", String)
], OutboxMessage.prototype, "aggregateId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "jsonb" }),
    __metadata("design:type", Object)
], OutboxMessage.prototype, "payload", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 32, default: "PENDING" }),
    __metadata("design:type", String)
], OutboxMessage.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "retry_count", type: "int", default: 0 }),
    __metadata("design:type", Number)
], OutboxMessage.prototype, "retryCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "scheduled_for", type: "timestamptz", default: () => "NOW()" }),
    __metadata("design:type", Date)
], OutboxMessage.prototype, "scheduledFor", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], OutboxMessage.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "processed_at", type: "timestamptz", nullable: true }),
    __metadata("design:type", Date)
], OutboxMessage.prototype, "processedAt", void 0);
exports.OutboxMessage = OutboxMessage = __decorate([
    (0, typeorm_1.Entity)("outbox_messages")
], OutboxMessage);
//# sourceMappingURL=outbox-message.entity.js.map