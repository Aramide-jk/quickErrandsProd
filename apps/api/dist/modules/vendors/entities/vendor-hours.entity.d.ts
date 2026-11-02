import { Vendor } from "./vendor.entity";
export declare class VendorHours {
    id: string;
    vendorId: string;
    dayOfWeek: number;
    openTime: string;
    closeTime: string;
    isClosed: boolean;
    vendor: Vendor;
}
