import { describe, it, expect, vi, beforeEach } from "vitest";
import { ForbiddenException, NotFoundException } from "@nestjs/common";
import { ExecutionContext } from "@nestjs/common";
import { Repository } from "typeorm";
import { VendorMembershipGuard } from "../src/common/guards/vendor-membership.guard";
import { Vendor } from "../src/modules/vendors/entities/vendor.entity";
import { AccountRoleType } from "../src/modules/auth/entities/account-role.entity";

describe("VendorMembershipGuard", () => {
  let guard: VendorMembershipGuard;
  let vendorRepo: Partial<Repository<Vendor>>;

  beforeEach(() => {
    vendorRepo = {
      findOne: vi.fn(),
    };
    guard = new VendorMembershipGuard(vendorRepo as Repository<Vendor>);
  });

  function createMockContext(user: any, params: any): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          user,
          params,
        }),
      }),
    } as unknown as ExecutionContext;
  }

  it("should allow SUPER_ADMIN access to any vendor", async () => {
    const context = createMockContext(
      { id: "admin-uuid", activeRole: AccountRoleType.SUPER_ADMIN, roles: [AccountRoleType.SUPER_ADMIN] },
      { id: "vendor-123" },
    );

    const canActivate = await guard.canActivate(context);
    expect(canActivate).toBe(true);
  });

  it("should allow owner access to their own vendor", async () => {
    (vendorRepo.findOne as any).mockResolvedValue({
      id: "vendor-123",
      ownerId: "owner-uuid",
    });

    const context = createMockContext(
      { id: "owner-uuid", activeRole: AccountRoleType.VENDOR_OWNER, roles: [AccountRoleType.VENDOR_OWNER] },
      { id: "vendor-123" },
    );

    const canActivate = await guard.canActivate(context);
    expect(canActivate).toBe(true);
  });

  it("should reject non-owner VENDOR_OWNER with ForbiddenException", async () => {
    (vendorRepo.findOne as any).mockResolvedValue({
      id: "vendor-123",
      ownerId: "owner-uuid",
    });

    const context = createMockContext(
      { id: "intruder-uuid", activeRole: AccountRoleType.VENDOR_OWNER, roles: [AccountRoleType.VENDOR_OWNER] },
      { id: "vendor-123" },
    );

    await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
  });

  it("should throw NotFoundException if vendor does not exist", async () => {
    (vendorRepo.findOne as any).mockResolvedValue(null);

    const context = createMockContext(
      { id: "owner-uuid", activeRole: AccountRoleType.VENDOR_OWNER, roles: [AccountRoleType.VENDOR_OWNER] },
      { id: "non-existent-vendor" },
    );

    await expect(guard.canActivate(context)).rejects.toThrow(NotFoundException);
  });
});
