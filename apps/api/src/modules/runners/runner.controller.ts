import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { RunnerService } from "./runner.service";
import { RunnerProfile, RunnerStatus } from "./entities/runner-profile.entity";
import {
  OnboardRunnerDto,
  UpdateRunnerLocationDto,
  ToggleOnlineStatusDto,
  SetGasEligibilityDto,
  UpdateRunnerStatusDto,
} from "./dto/runner.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AccountRoleType } from "../auth/entities/account-role.entity";

@ApiTags("Runners & Presence")
@Controller("runners")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RunnerController {
  constructor(private readonly runnerService: RunnerService) {}

  @Post("onboard")
  @ApiOperation({ summary: "Onboard current user as a runner (requires review before online)" })
  @ApiResponse({ status: 201, description: "Runner profile created successfully" })
  async onboard(
    @CurrentUser("id") accountId: string,
    @Body() dto: OnboardRunnerDto,
  ): Promise<RunnerProfile> {
    return this.runnerService.onboardRunner(accountId, dto);
  }

  @Get("me/profile")
  @ApiOperation({ summary: "Get current authenticated runner profile and presence status" })
  async getProfile(@CurrentUser("id") accountId: string): Promise<RunnerProfile> {
    return this.runnerService.getProfile(accountId);
  }

  @Patch("me/status")
  @ApiOperation({ summary: "Toggle runner online/offline shift status" })
  async toggleStatus(
    @CurrentUser("id") accountId: string,
    @Body() dto: ToggleOnlineStatusDto,
  ): Promise<{ isOnline: boolean }> {
    return this.runnerService.setOnlineStatus(accountId, dto.isOnline);
  }

  @Post("me/location")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Post high-frequency runner GPS heartbeat location to PostGIS" })
  async updateLocation(
    @CurrentUser("id") accountId: string,
    @Body() dto: UpdateRunnerLocationDto,
  ): Promise<{ success: boolean }> {
    await this.runnerService.updateLocation(accountId, dto);
    return { success: true };
  }
}

@ApiTags("Admin Operations")
@Controller("admin/runners")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountRoleType.SUPER_ADMIN)
@ApiBearerAuth()
export class AdminRunnerController {
  constructor(private readonly runnerService: RunnerService) {}

  @Patch(":id/status")
  @ApiOperation({ summary: "Admin approve or suspend runner profile" })
  async updateStatus(
    @Param("id") runnerId: string,
    @Body() dto: UpdateRunnerStatusDto,
  ): Promise<RunnerProfile> {
    return this.runnerService.setRunnerStatus(runnerId, dto.status);
  }

  @Patch(":id/gas-eligibility")
  @ApiOperation({ summary: "Admin explicit grant or revocation of Cooking Gas Refill safety eligibility" })
  async setGasEligibility(
    @CurrentUser("id") adminId: string,
    @Param("id") runnerId: string,
    @Body() dto: SetGasEligibilityDto,
  ): Promise<RunnerProfile> {
    return this.runnerService.setGasEligibility(adminId, runnerId, dto.isEligible);
  }
}
