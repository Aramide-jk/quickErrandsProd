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
exports.UpdateJobStatusDto = exports.VerifyPinDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const fulfillment_job_entity_1 = require("../entities/fulfillment-job.entity");
class VerifyPinDto {
    pin;
}
exports.VerifyPinDto = VerifyPinDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: "4821", description: "4-digit verification PIN provided by customer or vendor" }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Matches)(/^\d{4}$/, { message: "PIN must be exactly 4 numeric digits" }),
    __metadata("design:type", String)
], VerifyPinDto.prototype, "pin", void 0);
class UpdateJobStatusDto {
    status;
}
exports.UpdateJobStatusDto = UpdateJobStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: fulfillment_job_entity_1.JobStatus, example: fulfillment_job_entity_1.JobStatus.ARRIVED_AT_PICKUP }),
    (0, class_validator_1.IsEnum)(fulfillment_job_entity_1.JobStatus),
    __metadata("design:type", String)
], UpdateJobStatusDto.prototype, "status", void 0);
//# sourceMappingURL=dispatch.dto.js.map