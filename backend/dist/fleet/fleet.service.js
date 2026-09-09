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
exports.FleetService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const fleet_entity_1 = require("./fleet.entity");
let FleetService = class FleetService {
    fleetRepo;
    constructor(fleetRepo) {
        this.fleetRepo = fleetRepo;
    }
    async getAllFleet() {
        return this.fleetRepo.find({ order: { asset_tag: 'ASC' } });
    }
    async createAsset(data) {
        const asset = this.fleetRepo.create(data);
        return this.fleetRepo.save(asset);
    }
    async recordMeterLog(asset_id, hours) {
        const asset = await this.fleetRepo.findOne({ where: { asset_id } });
        if (!asset)
            throw new common_1.NotFoundException('Generator not found');
        asset.current_run_hours = Number(hours);
        if (asset.current_run_hours >= 4000) {
            asset.status = fleet_entity_1.AssetStatus.MAINTENANCE_DUE;
        }
        return this.fleetRepo.save(asset);
    }
};
exports.FleetService = FleetService;
exports.FleetService = FleetService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_entity_1.AssetFleet)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], FleetService);
//# sourceMappingURL=fleet.service.js.map