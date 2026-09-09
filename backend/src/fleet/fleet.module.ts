import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FleetController } from './fleet.controller';
import { FleetService } from './fleet.service';
import { AssetFleet } from './fleet.entity';
import { TelemetryService } from './telemetry.service';

@Module({
  imports: [TypeOrmModule.forFeature([AssetFleet])],
  controllers: [FleetController],
  providers: [FleetService, TelemetryService],
  exports: [FleetService, TelemetryService],
})
export class FleetModule {}