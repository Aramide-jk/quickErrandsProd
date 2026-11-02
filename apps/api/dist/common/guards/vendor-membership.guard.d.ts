import { CanActivate, ExecutionContext } from "@nestjs/common";
import { Repository } from "typeorm";
import { Vendor } from "../../modules/vendors/entities/vendor.entity";
export declare class VendorMembershipGuard implements CanActivate {
    private readonly vendorRepo;
    constructor(vendorRepo: Repository<Vendor>);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
