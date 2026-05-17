import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { PhasesModule } from './phases/phases.module';
import { ActivitiesModule } from './activities/activities.module';
import { TravelsModule } from './travels/travels.module';
import { WorkDaysModule } from './work-days/work-days.module';
import { EstimationsModule } from './estimations/estimations.module';
import { MissionReportsModule } from './mission-reports/mission-reports.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_DATABASE'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true,
        logging: false,
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    ProjectsModule,
    PhasesModule,
    ActivitiesModule,
    TravelsModule,
    WorkDaysModule,
    EstimationsModule,
    MissionReportsModule,
    ReportsModule,
  ],
})
export class AppModule {}
