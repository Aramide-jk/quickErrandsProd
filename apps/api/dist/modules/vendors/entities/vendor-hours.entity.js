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
exports.VendorHours = void 0;
const typeorm_1 = require("typeorm");
const vendor_entity_1 = require("./vendor.entity");
let VendorHours = class VendorHours {
    id;
    vendorId;
    dayOfWeek;
    openTime;
    closeTime;
    isClosed;
    vendor;
};
exports.VendorHours = VendorHours;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], VendorHours.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "vendor_id", type: "uuid" }),
    __metadata("design:type", String)
], VendorHours.prototype, "vendorId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "day_of_week", type: "int" }),
    __metadata("design:type", Number)
], VendorHours.prototype, "dayOfWeek", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "open_time", type: "time" }),
    __metadata("design:type", String)
], VendorHours.prototype, "openTime", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "close_time", type: "time" }),
    __metadata("design:type", String)
], VendorHours.prototype, "closeTime", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_closed", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], VendorHours.prototype, "isClosed", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => vendor_entity_1.Vendor, (vendor) => vendor.hours, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "vendor_id" }),
    __metadata("design:type", vendor_entity_1.Vendor)
], VendorHours.prototype, "vendor", void 0);
exports.VendorHours = VendorHours = __decorate([
    (0, typeorm_1.Entity)("vendor_hours"),
    (0, typeorm_1.Unique)("uq_vendor_day", ["vendorId", "dayOfWeek"])
], VendorHours);
//# sourceMappingURL=vendor-hours.entity.js.map