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
exports.SavedLocation = void 0;
const typeorm_1 = require("typeorm");
const campus_entity_1 = require("./campus.entity");
let SavedLocation = class SavedLocation {
    id;
    accountId;
    label;
    campusId;
    addressText;
    location;
    accessNotes;
    isDefault;
    createdAt;
    campus;
};
exports.SavedLocation = SavedLocation;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], SavedLocation.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "account_id", type: "uuid" }),
    __metadata("design:type", String)
], SavedLocation.prototype, "accountId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 64 }),
    __metadata("design:type", String)
], SavedLocation.prototype, "label", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "campus_id", type: "uuid" }),
    __metadata("design:type", String)
], SavedLocation.prototype, "campusId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "address_text", type: "text" }),
    __metadata("design:type", String)
], SavedLocation.prototype, "addressText", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "geometry",
        spatialFeatureType: "Point",
        srid: 4326,
    }),
    __metadata("design:type", Object)
], SavedLocation.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "access_notes", type: "text", nullable: true }),
    __metadata("design:type", String)
], SavedLocation.prototype, "accessNotes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_default", type: "boolean", default: false }),
    __metadata("design:type", Boolean)
], SavedLocation.prototype, "isDefault", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], SavedLocation.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => campus_entity_1.Campus, { onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "campus_id" }),
    __metadata("design:type", campus_entity_1.Campus)
], SavedLocation.prototype, "campus", void 0);
exports.SavedLocation = SavedLocation = __decorate([
    (0, typeorm_1.Entity)("saved_locations")
], SavedLocation);
//# sourceMappingURL=saved-location.entity.js.map