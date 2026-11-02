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
exports.CatalogOption = void 0;
const typeorm_1 = require("typeorm");
const catalog_option_group_entity_1 = require("./catalog-option-group.entity");
let CatalogOption = class CatalogOption {
    id;
    groupId;
    name;
    priceDeltaKobo;
    isAvailable;
    group;
};
exports.CatalogOption = CatalogOption;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], CatalogOption.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "group_id", type: "uuid" }),
    __metadata("design:type", String)
], CatalogOption.prototype, "groupId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 128 }),
    __metadata("design:type", String)
], CatalogOption.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: "price_delta_kobo",
        type: "bigint",
        default: 0,
        transformer: {
            to: (value) => value,
            from: (value) => Number(value),
        },
    }),
    __metadata("design:type", Number)
], CatalogOption.prototype, "priceDeltaKobo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "is_available", type: "boolean", default: true }),
    __metadata("design:type", Boolean)
], CatalogOption.prototype, "isAvailable", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => catalog_option_group_entity_1.CatalogOptionGroup, (group) => group.options, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "group_id" }),
    __metadata("design:type", catalog_option_group_entity_1.CatalogOptionGroup)
], CatalogOption.prototype, "group", void 0);
exports.CatalogOption = CatalogOption = __decorate([
    (0, typeorm_1.Entity)("catalog_options")
], CatalogOption);
//# sourceMappingURL=catalog-option.entity.js.map