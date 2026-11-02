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
exports.PaymentIntent = exports.PaymentStatus = void 0;
const typeorm_1 = require("typeorm");
const order_entity_1 = require("./order.entity");
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "PENDING";
    PaymentStatus["AUTHORIZED"] = "AUTHORIZED";
    PaymentStatus["PAID"] = "PAID";
    PaymentStatus["FAILED"] = "FAILED";
    PaymentStatus["REFUNDED"] = "REFUNDED";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
let PaymentIntent = class PaymentIntent {
    id;
    orderId;
    amountKobo;
    currency;
    status;
    provider;
    providerReference;
    simulationMode;
    idempotencyKey;
    createdAt;
    updatedAt;
    order;
};
exports.PaymentIntent = PaymentIntent;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], PaymentIntent.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "order_id", type: "uuid" }),
    __metadata("design:type", String)
], PaymentIntent.prototype, "orderId", void 0);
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
], PaymentIntent.prototype, "amountKobo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 3, default: "NGN" }),
    __metadata("design:type", String)
], PaymentIntent.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 32, default: PaymentStatus.PENDING }),
    __metadata("design:type", String)
], PaymentIntent.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 32, default: "SIMULATED" }),
    __metadata("design:type", String)
], PaymentIntent.prototype, "provider", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "provider_reference", type: "varchar", length: 255, nullable: true, unique: true }),
    __metadata("design:type", String)
], PaymentIntent.prototype, "providerReference", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "simulation_mode", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], PaymentIntent.prototype, "simulationMode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "idempotency_key", type: "varchar", length: 255, unique: true }),
    __metadata("design:type", String)
], PaymentIntent.prototype, "idempotencyKey", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], PaymentIntent.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at" }),
    __metadata("design:type", Date)
], PaymentIntent.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => order_entity_1.Order, (order) => order.paymentIntent, { onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "order_id" }),
    __metadata("design:type", order_entity_1.Order)
], PaymentIntent.prototype, "order", void 0);
exports.PaymentIntent = PaymentIntent = __decorate([
    (0, typeorm_1.Entity)("payment_intents")
], PaymentIntent);
//# sourceMappingURL=payment-intent.entity.js.map