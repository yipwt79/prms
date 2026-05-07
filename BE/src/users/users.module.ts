import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm'
import { User } from './user.entity';
import { AdminsController } from './admins/admins.controller';
import { AdminsService } from './admins/admins.service';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      User,
      // Profile,
      // Permission,
      // UserOrganization,
      // Role,
      // RolePermission
    ]),
  ],
  controllers: [AdminsController, UsersController],
  providers: [UsersService, AdminsService],
  exports: [UsersService],
})
export class UsersModule {}
