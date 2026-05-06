import { Module } from '@nestjs/common';
import { PassengersController } from './passengers.controller';
import { PassengersService } from './passengers.service';
import { ResourceModule } from '@app/resource/resource.module';

@Module({
  imports: [ResourceModule],
  controllers: [PassengersController],
  providers: [PassengersService],
})
export class PassengersModule {}
