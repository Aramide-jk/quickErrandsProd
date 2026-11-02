import { RunnerService } from "./runner.service";
import { RunnerProfile } from "./entities/runner-profile.entity";
import { OnboardRunnerDto, UpdateRunnerLocationDto, ToggleOnlineStatusDto, SetGasEligibilityDto, UpdateRunnerStatusDto } from "./dto/runner.dto";
export declare class RunnerController {
    private readonly runnerService;
    constructor(runnerService: RunnerService);
    onboard(accountId: string, dto: OnboardRunnerDto): Promise<RunnerProfile>;
    getProfile(accountId: string): Promise<RunnerProfile>;
    toggleStatus(accountId: string, dto: ToggleOnlineStatusDto): Promise<{
        isOnline: boolean;
    }>;
    updateLocation(accountId: string, dto: UpdateRunnerLocationDto): Promise<{
        success: boolean;
    }>;
}
export declare class AdminRunnerController {
    private readonly runnerService;
    constructor(runnerService: RunnerService);
    updateStatus(runnerId: string, dto: UpdateRunnerStatusDto): Promise<RunnerProfile>;
    setGasEligibility(adminId: string, runnerId: string, dto: SetGasEligibilityDto): Promise<RunnerProfile>;
}
