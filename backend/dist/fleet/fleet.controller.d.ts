import { FleetService } from './fleet.service';
import { AssetFleet } from './fleet.entity';
import { TelemetryService, TelemetryPayload } from './telemetry.service';
export declare class FleetController {
    private readonly fleetService;
    private readonly telemetryService;
    constructor(fleetService: FleetService, telemetryService: TelemetryService);
    findAll(): Promise<AssetFleet[]>;
    create(body: Partial<AssetFleet>): Promise<AssetFleet>;
    updateHours(id: string, hours: number): Promise<AssetFleet>;
    ingestTelemetry(payload: TelemetryPayload): Promise<{
        asset_tag: string;
        current_hours: number;
        hours_to_overhaul: number;
        alert_level: "NOMINAL" | "TIER_1_ADVISORY" | "TIER_2_PMWO" | "TIER_3_MANDATE";
        status: import("./fleet.entity").AssetStatus;
        timestamp: string;
    }>;
}
