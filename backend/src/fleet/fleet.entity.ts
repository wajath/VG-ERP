import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

export enum AssetStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  ON_RENT = 'ON_RENT',
  MAINTENANCE_DUE = 'MAINTENANCE_DUE',
  UNDER_REPAIR = 'UNDER_REPAIR',
  RETIRED = 'RETIRED',
}

@Entity('assets_fleet')
export class AssetFleet {
  @PrimaryGeneratedColumn('uuid')
  asset_id: string;

  @Column({ unique: true, length: 50 })
  asset_tag: string;

  @Column({ length: 100 })
  engine_serial_no: string;

  @Column({ type: 'numeric', precision: 6, scale: 2 })
  kva_rating: number;

  @Column({ type: 'varchar', length: 30, default: AssetStatus.AVAILABLE })
  status: AssetStatus;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0.0 })
  current_run_hours: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0.0 })
  last_major_service_hours: number;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 4000.0 })
  next_4000h_service_hours: number;

  @Column({ type: 'numeric', precision: 9, scale: 6, nullable: true })
  current_location_lat: number;

  @Column({ type: 'numeric', precision: 9, scale: 6, nullable: true })
  current_location_lng: number;

  @UpdateDateColumn()
  updated_at: Date;
}