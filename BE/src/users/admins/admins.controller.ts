import { Controller, Get, Post, Patch, Logger, Request, Body, Query, UseGuards, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiQuery, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@app/auth/jwt-auth.guard';
import { RolesGuard } from '@app/auth/roles.guard';
import { Roles } from '@app/common/decorators/roles.decorator';
import { Role } from '@app/common/enums/role.enum';
import { CreateAdminUsersDto } from './create-admin-users.dto';
import { UpdateAdminUsersDto } from './update-admin-users.dto';
import { AdminsService } from './admins.service';

@Controller('users/admins')
export class AdminsController {
  private readonly logger = new Logger(AdminsController.name);

  constructor(private adminsService: AdminsService) {}

  @ApiOperation({ summary: 'Create admin users' })
  @ApiBody({ type: CreateAdminUsersDto })
  @ApiResponse({ status: 201, description: 'Admin user(s) created successfully' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post()
  createAdminUsers(@Body() createAdminUsersDto: CreateAdminUsersDto): any {
    return this.adminsService.createAdminUsers(createAdminUsersDto.userIds);
  }

  @ApiOperation({ summary: 'Update admin users' })
  @ApiBody({ type: UpdateAdminUsersDto })
  @ApiResponse({ status: 201, description: 'Admin user(s) updated successfully' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Patch()
  updateAdminUsers(
    @Request() req,
    @Body() updateAdminUsersDto: UpdateAdminUsersDto
  ): any {
    // console.log(req.user);
    // console.log('updateAdminUsersDto:', updateAdminUsersDto);
    return this.adminsService.updateAdminUsers(req.user.userData, updateAdminUsersDto.userIdsRemove);
  }
}
