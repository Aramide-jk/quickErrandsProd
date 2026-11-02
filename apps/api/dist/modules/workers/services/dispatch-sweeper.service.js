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
var DispatchSweeperService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DispatchSweeperService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const dispatch_offer_entity_1 = require("../../dispatch/entities/dispatch-offer.entity");
const fulfillment_job_entity_1 = require("../../dispatch/entities/fulfillment-job.entity");
let DispatchSweeperService = DispatchSweeperService_1 = class DispatchSweeperService {
    offerRepo;
    jobRepo;
    dataSource;
    logger = new common_1.Logger(DispatchSweeperService_1.name);
    constructor(offerRepo, jobRepo, dataSource) {
        this.offerRepo = offerRepo;
        this.jobRepo = jobRepo;
        this.dataSource = dataSource;
    }
    async sweepExpiredOffers() {
        const now = new Date();
        const expiredOffers = await this.offerRepo.find({
            where: {
                status: dispatch_offer_entity_1.OfferStatus.OFFERED,
                expiresAt: (0, typeorm_2.LessThan)(now),
            },
        });
        if (expiredOffers.length === 0) {
            return 0;
        }
        let expiredCount = 0;
        for (const offer of expiredOffers) {
            await this.dataSource.transaction(async (em) => {
                const lockedOffer = await em.findOne(dispatch_offer_entity_1.DispatchOffer, {
                    where: { id: offer.id, status: dispatch_offer_entity_1.OfferStatus.OFFERED },
                    lock: { mode: "pessimistic_write" },
                });
                if (!lockedOffer)
                    return;
                lockedOffer.status = dispatch_offer_entity_1.OfferStatus.EXPIRED;
                await em.save(lockedOffer);
                expiredCount++;
            });
        }
        if (expiredCount > 0) {
            this.logger.log(`Expired ${expiredCount} stale dispatch offers`);
        }
        return expiredCount;
    }
};
exports.DispatchSweeperService = DispatchSweeperService;
exports.DispatchSweeperService = DispatchSweeperService = DispatchSweeperService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(dispatch_offer_entity_1.DispatchOffer)),
    __param(1, (0, typeorm_1.InjectRepository)(fulfillment_job_entity_1.FulfillmentJob)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], DispatchSweeperService);
//# sourceMappingURL=dispatch-sweeper.service.js.map