import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { ScheduleSeatsModule } from './schedule-seats/schedule-seats.module';
import { GuestController } from './guest/guest.controller';
import { ReservationsModule } from './reservations/reservations.module';
import { StageModule } from './stage/stage.module';
import { ScheduleModule } from './schedule/schedule.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    CloudinaryModule,
    ScheduleSeatsModule,
    ReservationsModule,
    StageModule,
    ScheduleModule,
  ],
  controllers: [AppController, GuestController],
  providers: [AppService],
})
export class AppModule {}
