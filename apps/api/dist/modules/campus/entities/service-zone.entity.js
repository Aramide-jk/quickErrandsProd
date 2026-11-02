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
exports.ServiceZone = void 0;
const typeorm_1 = require("typeorm");
const campus_entity_1 = require("./campus.entity");
let ServiceZone = class ServiceZone {
    id;
    campusId;
    name;
    serviceType;
    boundary;
    isActive;
    createdAt;
    campus;
};
exports.ServiceZone = ServiceZone;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], ServiceZone.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "campus_id", type: "uuid" }),
    __metadata("design:type", String)
], ServiceZone.prototype, "campusId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 128 }),
    __metadata("design:type", String)
], ServiceZone.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "service_type", type: "varchar", length: 64 }),
    __metadata("design:type", String)
], ServiceZone.prototype, "serviceType", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "geometry",
        spatialFeatureType: "Polygon",
        srid: 4326,
    }),
    __metadata("design:type", Object)
], ServiceZone.prototype, "boundary", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_active", type: "boolean", default: true }),
    __metadata("design:type", Boolean)
], ServiceZone.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], ServiceZone.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => campus_entity_1.Campus, (campus) => campus.serviceZones, { onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "campus_id" }),
    __metadata("design:type", campus_entity_1.Campus)
], ServiceZone.prototype, "campus", void 0);
exports.ServiceZone = ServiceZone = __decorate([
    (0, typeorm_1.Entity)("service_zones")
], ServiceZone);
//# sourceMappingURL=service-zone.entity.js.map