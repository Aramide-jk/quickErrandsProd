import { Campus } from "./campus.entity";
export declare class SavedLocation {
    id: string;
    accountId: string;
    label: string;
    campusId: string;
    addressText: string;
    location: any;
    accessNotes?: string;
    isDefault: boolean;
    createdAt: Date;
    campus: Campus;
}
