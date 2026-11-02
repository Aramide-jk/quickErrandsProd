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
var OutboxProcessorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutboxProcessorService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const outbox_message_entity_1 = require("../../../common/outbox/entities/outbox-message.entity");
let OutboxProcessorService = OutboxProcessorService_1 = class OutboxProcessorService {
    outboxRepo;
    logger = new common_1.Logger(OutboxProcessorService_1.name);
    constructor(outboxRepo) {
        this.outboxRepo = outboxRepo;
    }
    async processPendingMessages(batchSize = 50) {
        const now = new Date();
        const pendingMessages = await this.outboxRepo.find({
            where: {
                status: "PENDING",
                scheduledFor: (0, typeorm_2.LessThanOrEqual)(now),
            },
            take: batchSize,
            order: { scheduledFor: "ASC" },
        });
        if (pendingMessages.length === 0) {
            return 0;
        }
        let processedCount = 0;
        for (const msg of pendingMessages) {
            try {
                msg.status = "PROCESSING";
                await this.outboxRepo.save(msg);
                msg.status = "PROCESSED";
                msg.processedAt = new Date();
                await this.outboxRepo.save(msg);
                processedCount++;
            }
            catch (err) {
                msg.retryCount += 1;
                if (msg.retryCount >= 5) {
                    msg.status = "FAILED";
                }
                else {
                    msg.status = "PENDING";
                    msg.scheduledFor = new Date(Date.now() + Math.pow(2, msg.retryCount) * 5000);
                }
                await this.outboxRepo.save(msg);
                this.logger.error(`Error processing outbox message ${msg.id}: ${err.message}`);
            }
        }
        if (processedCount > 0) {
            this.logger.log(`Processed ${processedCount} outbox messages`);
        }
        return processedCount;
    }
};
exports.OutboxProcessorService = OutboxProcessorService;
exports.OutboxProcessorService = OutboxProcessorService = OutboxProcessorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(outbox_message_entity_1.OutboxMessage)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], OutboxProcessorService);
//# sourceMappingURL=outbox-processor.service.js.map