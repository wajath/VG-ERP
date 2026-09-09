import { Repository } from 'typeorm';
import { AssetFleet } from './fleet.entity';
export declare class FleetService {
    private readonly fleetRepo;
    constructor(fleetRepo: Repository<AssetFleet>);
    getAllFleet(): Promise<AssetFleet[]>;
    createAsset(data: Partial<AssetFleet>): Promise<AssetFleet>;
    recordMeterLog(asset_id: string, hours: number): Promise<AssetFleet>;
}
