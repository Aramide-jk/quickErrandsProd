import { CampusService, Landmark } from "./campus.service";
import { Campus } from "./entities/campus.entity";
import { SavedLocation } from "./entities/saved-location.entity";
export declare class CreateSavedLocationDto {
    label: string;
    campusId: string;
    addressText: string;
    latitude: number;
    longitude: number;
    accessNotes?: string;
    isDefault?: boolean;
}
export declare class CampusController {
    private readonly campusService;
    constructor(campusService: CampusService);
    listCampuses(): Promise<Campus[]>;
    getLandmarks(code: string): Promise<Landmark[]>;
    locateCampus(lat: string, lng: string): Promise<{
        campus: Campus | null;
    }>;
    listSavedLocations(accountId: string): Promise<SavedLocation[]>;
    createSavedLocation(accountId: string, dto: CreateSavedLocationDto): Promise<SavedLocation>;
    deleteSavedLocation(accountId: string, id: string): Promise<void>;
}
