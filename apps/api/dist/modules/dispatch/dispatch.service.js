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
exports.DispatchService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const node_crypto_1 = require("node:crypto");
const fulfillment_job_entity_1 = require("./entities/fulfillment-job.entity");
const dispatch_offer_entity_1 = require("./entities/dispatch-offer.entity");
const runner_assignment_entity_1 = require("./entities/runner-assignment.entity");
const order_entity_1 = require("../orders/entities/order.entity");
const runner_service_1 = require("../runners/runner.service");
let DispatchService = class DispatchService {
    jobRepo;
    offerRepo;
    assignmentRepo;
    orderRepo;
    runnerService;
    dataSource;
    constructor(jobRepo, offerRepo, assignmentRepo, orderRepo, runnerService, dataSource) {
        this.jobRepo = jobRepo;
        this.offerRepo = offerRepo;
        this.assignmentRepo = assignmentRepo;
        this.orderRepo = orderRepo;
        this.runnerService = runnerService;
        this.dataSource = dataSource;
    }
    hashPin(orderId, pin) {
        return (0, node_crypto_1.createHash)("sha256").update(`${orderId}:${pin}`).digest("hex");
    }
    async initiateDispatch(orderId) {
        const order = await this.orderRepo.findOne({ where: { id: orderId } });
        if (!order) {
            throw new common_1.NotFoundException(`Order ${orderId} not found`);
        }
        if (order.fulfillmentMode?.toUpperCase() === "PICKUP") {
            throw new common_1.BadRequestException("Pickup orders must not trigger runner dispatch");
        }
        const pickupPin = Math.floor(1000 + Math.random() * 9000).toString();
        const deliveryPin = Math.floor(1000 + Math.random() * 9000).toString();
        const pickupPinHash = this.hashPin(orderId, pickupPin);
        const deliveryPinHash = this.hashPin(orderId, deliveryPin);
        let job = await this.jobRepo.findOne({ where: { orderId } });
        if (!job) {
            job = this.jobRepo.create({
                orderId,
                status: fulfillment_job_entity_1.JobStatus.SEARCHING_RUNNER,
                requiresGasCapability: order.serviceType === "COOKING_GAS_REFILL",
                pickupPinHash,
                deliveryPinHash,
            });
            job = await this.jobRepo.save(job);
        }
        const pickupCoords = order.pickupLocation?.coordinates || [7.649, 11.152];
        const lng = pickupCoords[0];
        const lat = pickupCoords[1];
        const candidates = await this.runnerService.findAvailableRunners(order.campusId, lat, lng, 5000, order.serviceType);
        const expiresAt = new Date(Date.now() + 45000);
        const offers = [];
        for (const runner of candidates) {
            const offer = this.offerRepo.create({
                jobId: job.id,
                runnerId: runner.id,
                status: dispatch_offer_entity_1.OfferStatus.OFFERED,
                expiresAt,
            });
            offers.push(await this.offerRepo.save(offer));
        }
        return {
            job,
            offers,
            pickupPin,
            deliveryPin,
        };
    }
    async claimOffer(runnerId, offerId) {
        try {
            return await this.dataSource.transaction(async (em) => {
                const offer = await em.findOne(dispatch_offer_entity_1.DispatchOffer, {
                    where: { id: offerId },
                    relations: ["job"],
                });
                if (!offer) {
                    throw new common_1.NotFoundException(`Offer ${offerId} not found`);
                }
                if (offer.runnerId !== runnerId) {
                    throw new common_1.ForbiddenException("This dispatch offer was not addressed to you");
                }
                if (offer.status !== dispatch_offer_entity_1.OfferStatus.OFFERED) {
                    throw new common_1.ConflictException(`Offer has already been ${offer.status.toLowerCase()}`);
                }
                if (new Date() > offer.expiresAt) {
                    offer.status = dispatch_offer_entity_1.OfferStatus.EXPIRED;
                    await em.save(offer);
                    throw new common_1.ConflictException("Dispatch offer has expired");
                }
                const assignment = em.create(runner_assignment_entity_1.RunnerAssignment, {
                    jobId: offer.jobId,
                    runnerId,
                    status: runner_assignment_entity_1.AssignmentStatus.ACCEPTED,
                });
                const savedAssignment = await em.save(assignment);
                offer.status = dispatch_offer_entity_1.OfferStatus.ACCEPTED;
                await em.save(offer);
                const job = await em.findOne(fulfillment_job_entity_1.FulfillmentJob, { where: { id: offer.jobId } });
                if (job) {
                    job.status = fulfillment_job_entity_1.JobStatus.RUNNER_ASSIGNED;
                    await em.save(job);
                }
                await em
                    .createQueryBuilder()
                    .update(dispatch_offer_entity_1.DispatchOffer)
                    .set({ status: dispatch_offer_entity_1.OfferStatus.EXPIRED })
                    .where("job_id = :jobId AND id != :offerId AND status = :status", {
                    jobId: offer.jobId,
                    offerId: offer.id,
                    status: dispatch_offer_entity_1.OfferStatus.OFFERED,
                })
                    .execute();
                return {
                    assignment: savedAssignment,
                    job: job,
                };
            });
        }
        catch (err) {
            if (err.code === "23505" || err.message?.includes("idx_runner_assignment_single_winner")) {
                throw new common_1.ConflictException("Offer already claimed by another runner");
            }
            throw err;
        }
    }
    async verifyPickupPin(runnerId, jobId, pin) {
        const job = await this.jobRepo.findOne({ where: { id: jobId } });
        if (!job) {
            throw new common_1.NotFoundException(`Fulfillment job ${jobId} not found`);
        }
        const assignment = await this.assignmentRepo.findOne({
            where: { jobId, runnerId, status: runner_assignment_entity_1.AssignmentStatus.ACCEPTED },
        });
        if (!assignment) {
            throw new common_1.ForbiddenException("Runner is not actively assigned to this job");
        }
        const expectedHash = this.hashPin(job.orderId, pin);
        if (job.pickupPinHash !== expectedHash) {
            throw new common_1.BadRequestException("Invalid pickup verification PIN");
        }
        job.status = fulfillment_job_entity_1.JobStatus.PICKED_UP;
        await this.jobRepo.save(job);
        const order = await this.orderRepo.findOne({ where: { id: job.orderId } });
        if (order) {
            order.status = order_entity_1.OrderStatus.IN_TRANSIT;
            await this.orderRepo.save(order);
        }
        return { success: true };
    }
    async verifyDeliveryPin(runnerId, jobId, pin) {
        const job = await this.jobRepo.findOne({ where: { id: jobId } });
        if (!job) {
            throw new common_1.NotFoundException(`Fulfillment job ${jobId} not found`);
        }
        const assignment = await this.assignmentRepo.findOne({
            where: { jobId, runnerId, status: runner_assignment_entity_1.AssignmentStatus.ACCEPTED },
        });
        if (!assignment) {
            throw new common_1.ForbiddenException("Runner is not actively assigned to this job");
        }
        const expectedHash = this.hashPin(job.orderId, pin);
        if (job.deliveryPinHash !== expectedHash) {
            throw new common_1.BadRequestException("Invalid delivery verification PIN");
        }
        job.status = fulfillment_job_entity_1.JobStatus.DELIVERED;
        await this.jobRepo.save(job);
        assignment.status = runner_assignment_entity_1.AssignmentStatus.COMPLETED;
        assignment.completedAt = new Date();
        await this.assignmentRepo.save(assignment);
        const order = await this.orderRepo.findOne({ where: { id: job.orderId } });
        if (order) {
            order.status = order_entity_1.OrderStatus.DELIVERED;
            await this.orderRepo.save(order);
        }
        return { success: true };
    }
    async getJobByOrderId(orderId) {
        const job = await this.jobRepo.findOne({
            where: { orderId },
            relations: ["assignments", "assignments.runner", "assignments.runner.account"],
        });
        if (!job) {
            throw new common_1.NotFoundException(`Fulfillment job for order ${orderId} not found`);
        }
        return job;
    }
};
exports.DispatchService = DispatchService;
exports.DispatchService = DispatchService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fulfillment_job_entity_1.FulfillmentJob)),
    __param(1, (0, typeorm_1.InjectRepository)(dispatch_offer_entity_1.DispatchOffer)),
    __param(2, (0, typeorm_1.InjectRepository)(runner_assignment_entity_1.RunnerAssignment)),
    __param(3, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        runner_service_1.RunnerService,
        typeorm_2.DataSource])
], DispatchService);
//# sourceMappingURL=dispatch.service.js.map