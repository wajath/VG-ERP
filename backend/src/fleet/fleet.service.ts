import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssetFleet, AssetStatus } from './fleet.entity';

@Injectable()
export class FleetService {
  constructor(
    @InjectRepository(AssetFleet)
    private readonly fleetRepo: Repository<AssetFleet>,
  ) {}

  async getAllFleet(): Promise<AssetFleet[]> {
    return this.fleetRepo.find({ order: { asset_tag: 'ASC' } });
  }

  async createAsset(data: Partial<AssetFleet>): Promise<AssetFleet> {
    const asset = this.fleetRepo.create(data);
    return this.fleetRepo.save(asset);
  }

  async recordMeterLog(asset_id: string, hours: number): Promise<AssetFleet> {
    const asset = await this.fleetRepo.findOne({ where: { asset_id } });
    if (!asset) throw new NotFoundException('Generator not found');

    asset.current_run_hours = Number(hours);

    // Predictive Maintenance Engine Tiers
    if (asset.current_run_hours >= 4000) {
      asset.status = AssetStatus.MAINTENANCE_DUE;
    }

    return this.fleetRepo.save(asset);
  }
}