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
exports.CatalogItem = void 0;
const typeorm_1 = require("typeorm");
const vendor_entity_1 = require("../../vendors/entities/vendor.entity");
const catalog_option_group_entity_1 = require("./catalog-option-group.entity");
let CatalogItem = class CatalogItem {
    id;
    vendorId;
    name;
    description;
    priceKobo;
    isAvailable;
    stock;
    reservedStock;
    imageUrl;
    optionGroups;
    vendor;
    createdAt;
    updatedAt;
};
exports.CatalogItem = CatalogItem;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], CatalogItem.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "vendor_id", type: "uuid" }),
    __metadata("design:type", String)
], CatalogItem.prototype, "vendorId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 255 }),
    __metadata("design:type", String)
], CatalogItem.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], CatalogItem.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: "price_kobo",
        type: "bigint",
        transformer: {
            to: (value) => value,
            from: (value) => Number(value),
        },
    }),
    __metadata("design:type", Number)
], CatalogItem.prototype, "priceKobo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_available", type: "boolean", default: true }),
    __metadata("design:type", Boolean)
], CatalogItem.prototype, "isAvailable", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", nullable: true }),
    __metadata("design:type", Number)
], CatalogItem.prototype, "stock", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "reserved_stock", type: "int", default: 0 }),
    __metadata("design:type", Number)
], CatalogItem.prototype, "reservedStock", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "image_url", type: "text", nullable: true }),
    __metadata("design:type", String)
], CatalogItem.prototype, "imageUrl", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => catalog_option_group_entity_1.CatalogOptionGroup, (group) => group.catalogItem, { cascade: true }),
    __metadata("design:type", Array)
], CatalogItem.prototype, "optionGroups", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => vendor_entity_1.Vendor, (vendor) => vendor.catalogItems, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "vendor_id" }),
    __metadata("design:type", vendor_entity_1.Vendor)
], CatalogItem.prototype, "vendor", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at" }),
    __metadata("design:type", Date)
], CatalogItem.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at" }),
    __metadata("design:type", Date)
], CatalogItem.prototype, "updatedAt", void 0);
exports.CatalogItem = CatalogItem = __decorate([
    (0, typeorm_1.Entity)("catalog_items")
], CatalogItem);
//# sourceMappingURL=catalog-item.entity.js.map