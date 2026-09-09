export declare enum AssetStatus {
    AVAILABLE = "AVAILABLE",
    RESERVED = "RESERVED",
    ON_RENT = "ON_RENT",
    MAINTENANCE_DUE = "MAINTENANCE_DUE",
    UNDER_REPAIR = "UNDER_REPAIR",
    RETIRED = "RETIRED"
}
export declare class AssetFleet {
    asset_id: string;
    asset_tag: string;
    engine_serial_no: string;
    kva_rating: number;
    status: AssetStatus;
    current_run_hours: number;
    last_major_service_hours: number;
    next_4000h_service_hours: number;
    current_location_lat: number;
    current_location_lng: number;
    updated_at: Date;
}
