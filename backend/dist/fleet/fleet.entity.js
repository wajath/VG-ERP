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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssetFleet = exports.AssetStatus = void 0;
const typeorm_1 = require("typeorm");
var AssetStatus;
(function (AssetStatus) {
    AssetStatus["AVAILABLE"] = "AVAILABLE";
    AssetStatus["RESERVED"] = "RESERVED";
    AssetStatus["ON_RENT"] = "ON_RENT";
    AssetStatus["MAINTENANCE_DUE"] = "MAINTENANCE_DUE";
    AssetStatus["UNDER_REPAIR"] = "UNDER_REPAIR";
    AssetStatus["RETIRED"] = "RETIRED";
})(AssetStatus || (exports.AssetStatus = AssetStatus = {}));
let AssetFleet = class AssetFleet {
    asset_id;
    asset_tag;
    engine_serial_no;
    kva_rating;
    status;
    current_run_hours;
    last_major_service_hours;
    next_4000h_service_hours;
    current_location_lat;
    current_location_lng;
    updated_at;
};
exports.AssetFleet = AssetFleet;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], AssetFleet.prototype, "asset_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 50 }),
    __metadata("design:type", String)
], AssetFleet.prototype, "asset_tag", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100 }),
    __metadata("design:type", String)
], AssetFleet.prototype, "engine_serial_no", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 6, scale: 2 }),
    __metadata("design:type", Number)
], AssetFleet.prototype, "kva_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 30, default: AssetStatus.AVAILABLE }),
    __metadata("design:type", String)
], AssetFleet.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 10, scale: 2, default: 0.0 }),
    __metadata("design:type", Number)
], AssetFleet.prototype, "current_run_hours", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 10, scale: 2, default: 0.0 }),
    __metadata("design:type", Number)
], AssetFleet.prototype, "last_major_service_hours", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 10, scale: 2, default: 4000.0 }),
    __metadata("design:type", Number)
], AssetFleet.prototype, "next_4000h_service_hours", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 9, scale: 6, nullable: true }),
    __metadata("design:type", Number)
], AssetFleet.prototype, "current_location_lat", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 9, scale: 6, nullable: true }),
    __metadata("design:type", Number)
], AssetFleet.prototype, "current_location_lng", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], AssetFleet.prototype, "updated_at", void 0);
exports.AssetFleet = AssetFleet = __decorate([
    (0, typeorm_1.Entity)('assets_fleet')
], AssetFleet);
//# sourceMappingURL=fleet.entity.js.map