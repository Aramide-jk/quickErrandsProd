import { RunnerProfile } from "./runner-profile.entity";
export declare class RunnerPresence {
    runnerId: string;
    location: any;
    accuracyMeters?: number;
    isOnline: boolean;
    currentJobId?: string;
    lastSeenAt: Date;
    runner: RunnerProfile;
}
