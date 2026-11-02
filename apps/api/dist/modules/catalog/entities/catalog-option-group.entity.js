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
exports.CatalogOptionGroup = void 0;
const typeorm_1 = require("typeorm");
const catalog_item_entity_1 = require("./catalog-item.entity");
const catalog_option_entity_1 = require("./catalog-option.entity");
let CatalogOptionGroup = class CatalogOptionGroup {
    id;
    catalogItemId;
    name;
    minSelectable;
    maxSelectable;
    options;
    catalogItem;
};
exports.CatalogOptionGroup = CatalogOptionGroup;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], CatalogOptionGroup.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "catalog_item_id", type: "uuid" }),
    __metadata("design:type", String)
], CatalogOptionGroup.prototype, "catalogItemId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 128 }),
    __metadata("design:type", String)
], CatalogOptionGroup.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "min_selectable", type: "int", default: 0 }),
    __metadata("design:type", Number)
], CatalogOptionGroup.prototype, "minSelectable", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "max_selectable", type: "int", default: 1 }),
    __metadata("design:type", Number)
], CatalogOptionGroup.prototype, "maxSelectable", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => catalog_option_entity_1.CatalogOption, (option) => option.group, { cascade: true }),
    __metadata("design:type", Array)
], CatalogOptionGroup.prototype, "options", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => catalog_item_entity_1.CatalogItem, (item) => item.optionGroups, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "catalog_item_id" }),
    __metadata("design:type", catalog_item_entity_1.CatalogItem)
], CatalogOptionGroup.prototype, "catalogItem", void 0);
exports.CatalogOptionGroup = CatalogOptionGroup = __decorate([
    (0, typeorm_1.Entity)("catalog_option_groups")
], CatalogOptionGroup);
//# sourceMappingURL=catalog-option-group.entity.js.map