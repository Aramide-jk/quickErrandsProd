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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const catalog_service_1 = require("./catalog.service");
const catalog_dto_1 = require("./dto/catalog.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const vendor_membership_guard_1 = require("../../common/guards/vendor-membership.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
let CatalogController = class CatalogController {
    catalogService;
    constructor(catalogService) {
        this.catalogService = catalogService;
    }
    async getCatalog(vendorId, includeUnavailable) {
        return this.catalogService.getCatalog(vendorId, includeUnavailable === "true");
    }
    async addItem(vendorId, dto) {
        return this.catalogService.addItem(vendorId, dto);
    }
    async updateItem(vendorId, itemId, dto) {
        return this.catalogService.updateItem(vendorId, itemId, dto);
    }
    async deleteItem(vendorId, itemId) {
        return this.catalogService.deleteItem(vendorId, itemId);
    }
    async addOptionGroup(vendorId, itemId, dto) {
        return this.catalogService.addOptionGroup(vendorId, itemId, dto);
    }
    async addOption(vendorId, groupId, dto) {
        return this.catalogService.addOption(vendorId, groupId, dto);
    }
};
exports.CatalogController = CatalogController;
__decorate([
    (0, roles_decorator_1.Public)(),
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: "Get vendor's catalog items, option groups, and choices" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Catalog menu list" }),
    __param(0, (0, common_1.Param)("vendorId")),
    __param(1, (0, common_1.Query)("includeUnavailable")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "getCatalog", null);
__decorate([
    (0, common_1.Post)("items"),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, vendor_membership_guard_1.VendorMembershipGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Add a new item to vendor catalog" }),
    (0, swagger_1.ApiResponse)({ status: 201, description: "Item added successfully" }),
    __param(0, (0, common_1.Param)("vendorId")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, catalog_dto_1.CreateCatalogItemDto]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "addItem", null);
__decorate([
    (0, common_1.Patch)("items/:itemId"),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, vendor_membership_guard_1.VendorMembershipGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Update a catalog item (price in kobo, availability, etc.)" }),
    __param(0, (0, common_1.Param)("vendorId")),
    __param(1, (0, common_1.Param)("itemId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, catalog_dto_1.UpdateCatalogItemDto]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "updateItem", null);
__decorate([
    (0, common_1.Delete)("items/:itemId"),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, vendor_membership_guard_1.VendorMembershipGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: "Delete a catalog item" }),
    __param(0, (0, common_1.Param)("vendorId")),
    __param(1, (0, common_1.Param)("itemId")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "deleteItem", null);
__decorate([
    (0, common_1.Post)("items/:itemId/option-groups"),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, vendor_membership_guard_1.VendorMembershipGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Add an option group (e.g. Protein, Toppings) to a catalog item" }),
    __param(0, (0, common_1.Param)("vendorId")),
    __param(1, (0, common_1.Param)("itemId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, catalog_dto_1.CreateCatalogOptionGroupDto]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "addOptionGroup", null);
__decorate([
    (0, common_1.Post)("option-groups/:groupId/options"),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, vendor_membership_guard_1.VendorMembershipGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Add a choice option to an option group" }),
    __param(0, (0, common_1.Param)("vendorId")),
    __param(1, (0, common_1.Param)("groupId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, catalog_dto_1.CreateCatalogOptionDto]),
    __metadata("design:returntype", Promise)
], CatalogController.prototype, "addOption", null);
exports.CatalogController = CatalogController = __decorate([
    (0, swagger_1.ApiTags)("Catalog & Store Menu"),
    (0, common_1.Controller)("vendors/:vendorId/catalog"),
    __metadata("design:paramtypes", [catalog_service_1.CatalogService])
], CatalogController);
//# sourceMappingURL=catalog.controller.js.map