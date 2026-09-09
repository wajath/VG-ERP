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
exports.FleetController = void 0;
const common_1 = require("@nestjs/common");
const fleet_service_1 = require("./fleet.service");
const telemetry_service_1 = require("./telemetry.service");
let FleetController = class FleetController {
    fleetService;
    telemetryService;
    constructor(fleetService, telemetryService) {
        this.fleetService = fleetService;
        this.telemetryService = telemetryService;
    }
    async findAll() {
        return this.fleetService.getAllFleet();
    }
    async create(body) {
        return this.fleetService.createAsset(body);
    }
    async updateHours(id, hours) {
        return this.fleetService.recordMeterLog(id, hours);
    }
    async ingestTelemetry(payload) {
        return this.telemetryService.ingestPing(payload);
    }
};
exports.FleetController = FleetController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FleetController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FleetController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id/hours'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('hours')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], FleetController.prototype, "updateHours", null);
__decorate([
    (0, common_1.Post)('telemetry'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [telemetry_service_1.TelemetryPayload]),
    __metadata("design:returntype", Promise)
], FleetController.prototype, "ingestTelemetry", null);
exports.FleetController = FleetController = __decorate([
    (0, common_1.Controller)('fleet'),
    __metadata("design:paramtypes", [fleet_service_1.FleetService,
        telemetry_service_1.TelemetryService])
], FleetController);
//# sourceMappingURL=fleet.controller.js.map