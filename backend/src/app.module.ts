import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FleetModule } from './fleet/fleet.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', '127.0.0.1'),
        port: Number(config.get<number>('DB_PORT', 5432)),
        username: config.get<string>('DB_USER', 'erp_user'),
        password: config.get<string>('DB_PASS', 'erp_secret_password'),
        database: config.get<string>('DB_NAME', 'generator_erp_db'),
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),
    FleetModule,
  ],
})
export class AppModule {}