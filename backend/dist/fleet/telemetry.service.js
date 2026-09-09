"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryService = exports.TelemetryPayload = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const fleet_entity_1 = require("./fleet.entity");
class TelemetryPayload {
    asset_tag;
    iot_hours;
    fuel_level_pct;
    coolant_temp_c;
    battery_voltage;
}
exports.TelemetryPayload = TelemetryPayload;
let TelemetryService = class TelemetryService {
    assetRepo;
    constructor(assetRepo) {
        this.assetRepo = assetRepo;
    }
    async ingestPing(data) {
        const asset = await this.assetRepo.findOne({ where: { asset_tag: data.asset_tag } });
        if (!asset) {
            throw new Error(`Asset ${data.asset_tag} not found`);
        }
        const currentHours = Number(asset.current_run_hours);
        const newHours = Math.max(currentHours, data.iot_hours);
        asset.current_run_hours = newHours;
        const hoursToOverhaul = Number(asset.next_4000h_service_hours) - newHours;
        let alertLevel = 'NOMINAL';
        if (newHours >= 4000) {
            alertLevel = 'TIER_3_MANDATE';
            asset.status = 'MAINTENANCE_DUE';
        }
        else if (newHours >= 3900) {
            alertLevel = 'TIER_2_PMWO';
        }
        else if (newHours >= 3700) {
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
};
exports.TelemetryService = TelemetryService;
exports.TelemetryService = TelemetryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_entity_1.AssetFleet)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TelemetryService);
//# sourceMappingURL=telemetry.service.js.map