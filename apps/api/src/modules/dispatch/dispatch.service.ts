import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { createHash } from "node:crypto";
import { FulfillmentJob, JobStatus } from "./entities/fulfillment-job.entity";
import { DispatchOffer, OfferStatus } from "./entities/dispatch-offer.entity";
import { RunnerAssignment, AssignmentStatus } from "./entities/runner-assignment.entity";
import { Order, OrderStatus } from "../orders/entities/order.entity";
import { RunnerService } from "../runners/runner.service";

@Injectable()
export class DispatchService {
  constructor(
    @InjectRepository(FulfillmentJob)
    private readonly jobRepo: Repository<FulfillmentJob>,
    @InjectRepository(DispatchOffer)
    private readonly offerRepo: Repository<DispatchOffer>,
    @InjectRepository(RunnerAssignment)
    private readonly assignmentRepo: Repository<RunnerAssignment>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    private readonly runnerService: RunnerService,
    private readonly dataSource: DataSource,
  ) {}

  hashPin(orderId: string, pin: string): string {
    return createHash("sha256").update(`${orderId}:${pin}`).digest("hex");
  }

  async initiateDispatch(orderId: string): Promise<{
    job: FulfillmentJob;
    offers: DispatchOffer[];
    pickupPin: string;
    deliveryPin: string;
  }> {
    const order = await this.orderRepo.findOne({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.fulfillmentMode?.toUpperCase() === "PICKUP") {
      throw new BadRequestException("Pickup orders must not trigger runner dispatch");
    }

    const pickupPin = Math.floor(1000 + Math.random() * 9000).toString();
    const deliveryPin = Math.floor(1000 + Math.random() * 9000).toString();

    const pickupPinHash = this.hashPin(orderId, pickupPin);
    const deliveryPinHash = this.hashPin(orderId, deliveryPin);

    let job = await this.jobRepo.findOne({ where: { orderId } });
    if (!job) {
      job = this.jobRepo.create({
        orderId,
        status: JobStatus.SEARCHING_RUNNER,
        requiresGasCapability: order.serviceType === "COOKING_GAS_REFILL",
        pickupPinHash,
        deliveryPinHash,
      });
      job = await this.jobRepo.save(job);
    }

    // Extract pickup coordinates from order PostGIS point
    const pickupCoords = order.pickupLocation?.coordinates || [7.649, 11.152];
    const lng = pickupCoords[0];
    const lat = pickupCoords[1];

    // Find available runners within 5km radius (with Cooking Gas gating if applicable)
    const candidates = await this.runnerService.findAvailableRunners(
      order.campusId,
      lat,
      lng,
      5000,
      order.serviceType,
    );

    // Create 45-second offers for each candidate
    const expiresAt = new Date(Date.now() + 45000);
    const offers: DispatchOffer[] = [];

    for (const runner of candidates) {
      const offer = this.offerRepo.create({
        jobId: job.id,
        runnerId: runner.id,
        status: OfferStatus.OFFERED,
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

  async claimOffer(
    runnerId: string,
    offerId: string,
  ): Promise<{ assignment: RunnerAssignment; job: FulfillmentJob }> {
    try {
      return await this.dataSource.transaction(async (em) => {
        const offer = await em.findOne(DispatchOffer, {
          where: { id: offerId },
          relations: ["job"],
        });

        if (!offer) {
          throw new NotFoundException(`Offer ${offerId} not found`);
        }

        if (offer.runnerId !== runnerId) {
          throw new ForbiddenException("This dispatch offer was not addressed to you");
        }

        if (offer.status !== OfferStatus.OFFERED) {
          throw new ConflictException(`Offer has already been ${offer.status.toLowerCase()}`);
        }

        if (new Date() > offer.expiresAt) {
          offer.status = OfferStatus.EXPIRED;
          await em.save(offer);
          throw new ConflictException("Dispatch offer has expired");
        }

        // ATOMIC SINGLE-WINNER INVARIANT:
        // Attempting to create RunnerAssignment with status ACCEPTED.
        // If another runner won the race condition, Postgres unique partial index
        // `idx_runner_assignment_single_winner` rejects with error code 23505!
        const assignment = em.create(RunnerAssignment, {
          jobId: offer.jobId,
          runnerId,
          status: AssignmentStatus.ACCEPTED,
        });

        const savedAssignment = await em.save(assignment);

        // Update offer to ACCEPTED
        offer.status = OfferStatus.ACCEPTED;
        await em.save(offer);

        // Update Job status to RUNNER_ASSIGNED
        const job = await em.findOne(FulfillmentJob, { where: { id: offer.jobId } });
        if (job) {
          job.status = JobStatus.RUNNER_ASSIGNED;
          await em.save(job);
        }

        // Expire other pending offers for this job
        await em
          .createQueryBuilder()
          .update(DispatchOffer)
          .set({ status: OfferStatus.EXPIRED })
          .where("job_id = :jobId AND id != :offerId AND status = :status", {
            jobId: offer.jobId,
            offerId: offer.id,
            status: OfferStatus.OFFERED,
          })
          .execute();

        return {
          assignment: savedAssignment,
          job: job!,
        };
      });
    } catch (err: any) {
      if (err.code === "23505" || err.message?.includes("idx_runner_assignment_single_winner")) {
        throw new ConflictException("Offer already claimed by another runner");
      }
      throw err;
    }
  }

  async verifyPickupPin(
    runnerId: string,
    jobId: string,
    pin: string,
  ): Promise<{ success: boolean }> {
    const job = await this.jobRepo.findOne({ where: { id: jobId } });
    if (!job) {
      throw new NotFoundException(`Fulfillment job ${jobId} not found`);
    }

    const assignment = await this.assignmentRepo.findOne({
      where: { jobId, runnerId, status: AssignmentStatus.ACCEPTED },
    });
    if (!assignment) {
      throw new ForbiddenException("Runner is not actively assigned to this job");
    }

    const expectedHash = this.hashPin(job.orderId, pin);
    if (job.pickupPinHash !== expectedHash) {
      throw new BadRequestException("Invalid pickup verification PIN");
    }

    job.status = JobStatus.PICKED_UP;
    await this.jobRepo.save(job);

    const order = await this.orderRepo.findOne({ where: { id: job.orderId } });
    if (order) {
      order.status = OrderStatus.IN_TRANSIT;
      await this.orderRepo.save(order);
    }

    return { success: true };
  }

  async verifyDeliveryPin(
    runnerId: string,
    jobId: string,
    pin: string,
  ): Promise<{ success: boolean }> {
    const job = await this.jobRepo.findOne({ where: { id: jobId } });
    if (!job) {
      throw new NotFoundException(`Fulfillment job ${jobId} not found`);
    }

    const assignment = await this.assignmentRepo.findOne({
      where: { jobId, runnerId, status: AssignmentStatus.ACCEPTED },
    });
    if (!assignment) {
      throw new ForbiddenException("Runner is not actively assigned to this job");
    }

    const expectedHash = this.hashPin(job.orderId, pin);
    if (job.deliveryPinHash !== expectedHash) {
      throw new BadRequestException("Invalid delivery verification PIN");
    }

    job.status = JobStatus.DELIVERED;
    await this.jobRepo.save(job);

    assignment.status = AssignmentStatus.COMPLETED;
    assignment.completedAt = new Date();
    await this.assignmentRepo.save(assignment);

    const order = await this.orderRepo.findOne({ where: { id: job.orderId } });
    if (order) {
      order.status = OrderStatus.DELIVERED;
      await this.orderRepo.save(order);
    }

    return { success: true };
  }

  async getJobByOrderId(orderId: string): Promise<FulfillmentJob> {
    const job = await this.jobRepo.findOne({
      where: { orderId },
      relations: ["assignments", "assignments.runner", "assignments.runner.account"],
    });
    if (!job) {
      throw new NotFoundException(`Fulfillment job for order ${orderId} not found`);
    }
    return job;
  }
}
