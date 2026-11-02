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
exports.InventoryReservation = exports.ReservationStatus = void 0;
const typeorm_1 = require("typeorm");
const order_entity_1 = require("./order.entity");
const catalog_item_entity_1 = require("../../catalog/entities/catalog-item.entity");
var ReservationStatus;
(function (ReservationStatus) {
    ReservationStatus["ACTIVE"] = "ACTIVE";
    ReservationStatus["CONFIRMED"] = "CONFIRMED";
    ReservationStatus["RELEASED"] = "RELEASED";
})(ReservationStatus || (exports.ReservationStatus = ReservationStatus = {}));
let InventoryReservation = class InventoryReservation {
    id;
    orderId;
    catalogItemId;
    quantity;
    reservedUntil;
    status;
    order;
    catalogItem;
    createdAt;
};
exports.InventoryReservation = InventoryReservation;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], InventoryReservation.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "order_id", type: "uuid" }),
    __metadata("design:type", String)
], InventoryReservation.prototype, "orderId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "catalog_item_id", type: "uuid" }),
    __metadata("design:type", String)
], InventoryReservation.prototype, "catalogItemId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int" }),
    __metadata("design:type", Number)
], InventoryReservation.prototype, "quantity", void 0);
__decorate([
    (0, typeorm_1.Index)("idx_inventory_reservations_until"),
    (0, typeorm_1.Column)({ name: "reserved_until", type: "timestamptz" }),
    __metadata("design:type", Date)
], InventoryReservation.prototype, "reservedUntil", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "varchar",
        length: 32,
        default: ReservationStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], InventoryReservation.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => order_entity_1.Order, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "order_id" }),
    __metadata("design:type", order_entity_1.Order)
], InventoryReservation.prototype, "order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => catalog_item_entity_1.CatalogItem, { onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "catalog_item_id" }),
    __metadata("design:type", catalog_item_entity_1.CatalogItem)
], InventoryReservation.prototype, "catalogItem", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], InventoryReservation.prototype, "createdAt", void 0);
exports.InventoryReservation = InventoryReservation = __decorate([
    (0, typeorm_1.Entity)("inventory_reservations")
], InventoryReservation);
//# sourceMappingURL=inventory-reservation.entity.js.map