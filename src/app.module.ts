import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module';
import { ConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { FeaturesModule } from './features/features.module';

@Module({
  imports: [ConfigModule, DatabaseModule, CommonModule, FeaturesModule],
})
export class AppModule {}
