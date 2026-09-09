import { Controller, Get, Post, Body, Param, Patch } from '@nestjs/common';
import { FleetService } from './fleet.service';
import { AssetFleet } from './fleet.entity';
import { TelemetryService, TelemetryPayload } from './telemetry.service';

@Controller('fleet')
export class FleetController {
  constructor(
    private readonly fleetService: FleetService,
    private readonly telemetryService: TelemetryService,
  ) {}

  @Get()
  async findAll(): Promise<AssetFleet[]> {
    return this.fleetService.getAllFleet();
  }

  @Post()
  async create(@Body() body: Partial<AssetFleet>): Promise<AssetFleet> {
    return this.fleetService.createAsset(body);
  }

  @Patch(':id/hours')
  async updateHours(
    @Param('id') id: string,
    @Body('hours') hours: number,
  ): Promise<AssetFleet> {
    return this.fleetService.recordMeterLog(id, hours);
  }

  @Post('telemetry')
  async ingestTelemetry(@Body() payload: TelemetryPayload) {
    return this.telemetryService.ingestPing(payload);
  }
}