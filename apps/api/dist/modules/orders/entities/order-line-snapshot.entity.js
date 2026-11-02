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
exports.OrderLineSnapshot = void 0;
const typeorm_1 = require("typeorm");
const order_entity_1 = require("./order.entity");
let OrderLineSnapshot = class OrderLineSnapshot {
    id;
    orderId;
    catalogItemId;
    name;
    unitPriceKobo;
    quantity;
    totalPriceKobo;
    optionsSnapshot;
    order;
};
exports.OrderLineSnapshot = OrderLineSnapshot;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], OrderLineSnapshot.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "order_id", type: "uuid" }),
    __metadata("design:type", String)
], OrderLineSnapshot.prototype, "orderId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "catalog_item_id", type: "uuid", nullable: true }),
    __metadata("design:type", String)
], OrderLineSnapshot.prototype, "catalogItemId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 255 }),
    __metadata("design:type", String)
], OrderLineSnapshot.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: "unit_price_kobo",
        type: "bigint",
        transformer: {
            to: (v) => v,
            from: (v) => Number(v),
        },
    }),
    __metadata("design:type", Number)
], OrderLineSnapshot.prototype, "unitPriceKobo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int" }),
    __metadata("design:type", Number)
], OrderLineSnapshot.prototype, "quantity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: "total_price_kobo",
        type: "bigint",
        transformer: {
            to: (v) => v,
            from: (v) => Number(v),
        },
    }),
    __metadata("design:type", Number)
], OrderLineSnapshot.prototype, "totalPriceKobo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "options_snapshot", type: "jsonb", default: () => "'[]'" }),
    __metadata("design:type", Object)
], OrderLineSnapshot.prototype, "optionsSnapshot", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => order_entity_1.Order, (order) => order.lineSnapshots, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "order_id" }),
    __metadata("design:type", order_entity_1.Order)
], OrderLineSnapshot.prototype, "order", void 0);
exports.OrderLineSnapshot = OrderLineSnapshot = __decorate([
    (0, typeorm_1.Entity)("order_line_snapshots")
], OrderLineSnapshot);
//# sourceMappingURL=order-line-snapshot.entity.js.map