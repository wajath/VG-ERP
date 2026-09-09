import { Repository } from 'typeorm';
import { AssetFleet, AssetStatus } from './fleet.entity';
export declare class TelemetryPayload {
    asset_tag: string;
    iot_hours: number;
    fuel_level_pct: number;
    coolant_temp_c?: number;
    battery_voltage?: number;
}
export declare class TelemetryService {
    private readonly assetRepo;
    constructor(assetRepo: Repository<AssetFleet>);
    ingestPing(data: TelemetryPayload): Promise<{
        asset_tag: string;
        current_hours: number;
        hours_to_overhaul: number;
        alert_level: "NOMINAL" | "TIER_1_ADVISORY" | "TIER_2_PMWO" | "TIER_3_MANDATE";
        status: AssetStatus;
        timestamp: string;
    }>;
}
