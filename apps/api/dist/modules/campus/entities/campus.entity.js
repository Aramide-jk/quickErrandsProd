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
exports.Campus = void 0;
const typeorm_1 = require("typeorm");
const service_zone_entity_1 = require("./service-zone.entity");
let Campus = class Campus {
    id;
    name;
    code;
    boundary;
    isActive;
    createdAt;
    serviceZones;
};
exports.Campus = Campus;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Campus.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 128 }),
    __metadata("design:type", String)
], Campus.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 32, unique: true }),
    __metadata("design:type", String)
], Campus.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "geometry",
        spatialFeatureType: "Polygon",
        srid: 4326,
    }),
    __metadata("design:type", Object)
], Campus.prototype, "boundary", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_active", type: "boolean", default: true }),
    __metadata("design:type", Boolean)
], Campus.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], Campus.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => service_zone_entity_1.ServiceZone, (zone) => zone.campus),
    __metadata("design:type", Array)
], Campus.prototype, "serviceZones", void 0);
exports.Campus = Campus = __decorate([
    (0, typeorm_1.Entity)("campuses")
], Campus);
//# sourceMappingURL=campus.entity.js.map