import { Campus } from "./campus.entity";
export declare class ServiceZone {
    id: string;
    campusId: string;
    name: string;
    serviceType: string;
    boundary: any;
    isActive: boolean;
    createdAt: Date;
    campus: Campus;
}
