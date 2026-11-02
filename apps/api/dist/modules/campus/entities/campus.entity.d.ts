import { ServiceZone } from "./service-zone.entity";
export declare class Campus {
    id: string;
    name: string;
    code: string;
    boundary: any;
    isActive: boolean;
    createdAt: Date;
    serviceZones: ServiceZone[];
}
