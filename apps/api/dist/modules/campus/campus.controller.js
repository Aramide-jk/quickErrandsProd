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
exports.CampusController = exports.CreateSavedLocationDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const campus_service_1 = require("./campus.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const class_validator_1 = require("class-validator");
class CreateSavedLocationDto {
    label;
    campusId;
    addressText;
    latitude;
    longitude;
    accessNotes;
    isDefault;
}
exports.CreateSavedLocationDto = CreateSavedLocationDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateSavedLocationDto.prototype, "label", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateSavedLocationDto.prototype, "campusId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateSavedLocationDto.prototype, "addressText", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateSavedLocationDto.prototype, "latitude", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateSavedLocationDto.prototype, "longitude", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateSavedLocationDto.prototype, "accessNotes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateSavedLocationDto.prototype, "isDefault", void 0);
let CampusController = class CampusController {
    campusService;
    constructor(campusService) {
        this.campusService = campusService;
    }
    async listCampuses() {
        return this.campusService.listCampuses();
    }
    async getLandmarks(code) {
        return this.campusService.getLandmarks(code);
    }
    async locateCampus(lat, lng) {
        const campus = await this.campusService.locateCampus(parseFloat(lat), parseFloat(lng));
        return { campus };
    }
    async listSavedLocations(accountId) {
        return this.campusService.listSavedLocations(accountId);
    }
    async createSavedLocation(accountId, dto) {
        return this.campusService.createSavedLocation(accountId, dto);
    }
    async deleteSavedLocation(accountId, id) {
        return this.campusService.deleteSavedLocation(accountId, id);
    }
};
exports.CampusController = CampusController;
__decorate([
    (0, roles_decorator_1.Public)(),
    (0, common_1.Get)("campuses"),
    (0, swagger_1.ApiOperation)({ summary: "List active campuses" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Active campuses list" }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CampusController.prototype, "listCampuses", null);
__decorate([
    (0, roles_decorator_1.Public)(),
    (0, common_1.Get)("campuses/:code/landmarks"),
    (0, swagger_1.ApiOperation)({ summary: "Get curated landmarks for a campus" }),
    __param(0, (0, common_1.Param)("code")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CampusController.prototype, "getLandmarks", null);
__decorate([
    (0, roles_decorator_1.Public)(),
    (0, common_1.Get)("campuses/locate"),
    (0, swagger_1.ApiOperation)({ summary: "Locate campus by GPS coordinates using PostGIS containment" }),
    __param(0, (0, common_1.Query)("lat")),
    __param(1, (0, common_1.Query)("lng")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CampusController.prototype, "locateCampus", null);
__decorate([
    (0, common_1.Get)("users/me/addresses"),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "List saved delivery locations for current user" }),
    __param(0, (0, current_user_decorator_1.CurrentUser)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CampusController.prototype, "listSavedLocations", null);
__decorate([
    (0, common_1.Post)("users/me/addresses"),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Create a new saved delivery location" }),
    __param(0, (0, current_user_decorator_1.CurrentUser)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateSavedLocationDto]),
    __metadata("design:returntype", Promise)
], CampusController.prototype, "createSavedLocation", null);
__decorate([
    (0, common_1.Delete)("users/me/addresses/:id"),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: "Delete a saved delivery location" }),
    __param(0, (0, current_user_decorator_1.CurrentUser)("id")),
    __param(1, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CampusController.prototype, "deleteSavedLocation", null);
exports.CampusController = CampusController = __decorate([
    (0, swagger_1.ApiTags)("Campuses & Saved Locations"),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [campus_service_1.CampusService])
], CampusController);
//# sourceMappingURL=campus.controller.js.map