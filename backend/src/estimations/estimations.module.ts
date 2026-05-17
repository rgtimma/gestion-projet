import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Estimation } from './estimation.entity';
import { EstimationsService } from './estimations.service';
import { EstimationsController } from './estimations.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Estimation])],
  providers: [EstimationsService],
  controllers: [EstimationsController],
  exports: [EstimationsService],
})
export class EstimationsModule {}
