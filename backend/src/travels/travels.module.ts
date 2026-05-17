import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Travel } from './travel.entity';
import { TravelsService } from './travels.service';
import { TravelsController } from './travels.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Travel])],
  providers: [TravelsService],
  controllers: [TravelsController],
  exports: [TravelsService],
})
export class TravelsModule {}
