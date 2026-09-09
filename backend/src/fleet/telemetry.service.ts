import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssetFleet, AssetStatus } from './fleet.entity';

export class TelemetryPayload {
  asset_tag!: string;
  iot_hours!: number;
  fuel_level_pct!: number;
  coolant_temp_c?: number;
  battery_voltage?: number;
}

@Injectable()
export class TelemetryService {
  constructor(
    @InjectRepository(AssetFleet)
    private readonly assetRepo: Repository<AssetFleet>,
  ) {}

  async ingestPing(data: TelemetryPayload) {
    const asset = await this.assetRepo.findOne({ where: { asset_tag: data.asset_tag } });
    if (!asset) {
      throw new Error(`Asset ${data.asset_tag} not found`);
    }

    const currentHours = Number(asset.current_run_hours);
    const newHours = Math.max(currentHours, data.iot_hours);
    asset.current_run_hours = newHours;

    // Evaluate 4,000h Maintenance Milestones
    const hoursToOverhaul = Number(asset.next_4000h_service_hours) - newHours;
    let alertLevel: 'NOMINAL' | 'TIER_1_ADVISORY' | 'TIER_2_PMWO' | 'TIER_3_MANDATE' = 'NOMINAL';

    if (newHours >= 4000) {
      alertLevel = 'TIER_3_MANDATE';
      asset.status = 'MAINTENANCE_DUE' as unknown as AssetStatus;
    } else if (newHours >= 3900) {
      alertLevel = 'TIER_2_PMWO';
    } else if (newHours >= 3700) {
      alertLevel = 'TIER_1_ADVISORY';
    }

    await this.assetRepo.save(asset);

    return {
      asset_tag: asset.asset_tag,
      current_hours: newHours,
      hours_to_overhaul: Math.max(0, hoursToOverhaul),
      alert_level: alertLevel,
      status: asset.status,
      timestamp: new Date().toISOString(),
    };
  }
}