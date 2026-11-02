import { Repository } from "typeorm";
import { Campus } from "./entities/campus.entity";
import { ServiceZone } from "./entities/service-zone.entity";
import { SavedLocation } from "./entities/saved-location.entity";
export interface Landmark {
    id: string;
    name: string;
    category: "hostel" | "faculty" | "gate" | "library" | "admin" | "sports" | "commercial";
    latitude: number;
    longitude: number;
    popularDropoff?: boolean;
}
export declare const ABU_SAMARU_LANDMARKS: Landmark[];
export declare const ABU_KONGO_LANDMARKS: Landmark[];
export declare class CampusService {
    private readonly campusRepo;
    private readonly zoneRepo;
    private readonly savedLocationRepo;
    constructor(campusRepo: Repository<Campus>, zoneRepo: Repository<ServiceZone>, savedLocationRepo: Repository<SavedLocation>);
    listCampuses(): Promise<Campus[]>;
    getLandmarks(campusCode: string): Promise<Landmark[]>;
    locateCampus(latitude: number, longitude: number): Promise<Campus | null>;
    listSavedLocations(accountId: string): Promise<SavedLocation[]>;
    createSavedLocation(accountId: string, data: {
        label: string;
        campusId: string;
        addressText: string;
        latitude: number;
        longitude: number;
        accessNotes?: string;
        isDefault?: boolean;
    }): Promise<SavedLocation>;
    deleteSavedLocation(accountId: string, locationId: string): Promise<void>;
}
