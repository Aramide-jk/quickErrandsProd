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
exports.CreateCatalogOptionDto = exports.CreateCatalogOptionGroupDto = exports.UpdateCatalogItemDto = exports.CreateCatalogItemDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateCatalogItemDto {
    name;
    description;
    priceKobo;
    imageUrl;
    isAvailable;
}
exports.CreateCatalogItemDto = CreateCatalogItemDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: "Special Fried Rice & Chicken" }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCatalogItemDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: "Seasoned basmati rice with fried peppered chicken" }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateCatalogItemDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 250000, description: "Price in integer minor currency units (Kobo). E.g. 2,500 NGN = 250000 Kobo" }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0, { message: "Price in kobo must be greater than or equal to 0" }),
    __metadata("design:type", Number)
], CreateCatalogItemDto.prototype, "priceKobo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: "https://cdn.quickerrand.app/catalog/fried-rice.png" }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateCatalogItemDto.prototype, "imageUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateCatalogItemDto.prototype, "isAvailable", void 0);
class UpdateCatalogItemDto {
    name;
    description;
    priceKobo;
    imageUrl;
    isAvailable;
}
exports.UpdateCatalogItemDto = UpdateCatalogItemDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: "Special Fried Rice & Peppered Chicken" }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateCatalogItemDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateCatalogItemDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 280000 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateCatalogItemDto.prototype, "priceKobo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateCatalogItemDto.prototype, "imageUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateCatalogItemDto.prototype, "isAvailable", void 0);
class CreateCatalogOptionGroupDto {
    name;
    minSelectable;
    maxSelectable;
}
exports.CreateCatalogOptionGroupDto = CreateCatalogOptionGroupDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: "Choose Protein" }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCatalogOptionGroupDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1, description: "Minimum number of choices required" }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateCatalogOptionGroupDto.prototype, "minSelectable", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1, description: "Maximum choices allowed" }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateCatalogOptionGroupDto.prototype, "maxSelectable", void 0);
class CreateCatalogOptionDto {
    name;
    priceDeltaKobo;
    isAvailable;
}
exports.CreateCatalogOptionDto = CreateCatalogOptionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: "Extra Beef" }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCatalogOptionDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 50000, description: "Additional price in integer kobo (500 NGN = 50000 Kobo)" }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateCatalogOptionDto.prototype, "priceDeltaKobo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateCatalogOptionDto.prototype, "isAvailable", void 0);
//# sourceMappingURL=catalog.dto.js.map