import {
  Controller,
  Get,
  Post,
  Logger,
  Request,
  Body,
  Query,
  UseGuards,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiQuery,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './create-user.dto';
import { JwtAuthGuard } from '@app/auth/jwt-auth.guard';
import { RolesGuard } from '@app/auth/roles.guard';
import { Roles } from '@app/common/decorators/roles.decorator';
import { Role } from '@app/common/enums/role.enum';

@ApiTags('users')
@Controller('users')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private usersService: UsersService) {}

  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'Returns an array of users' })
  @ApiResponse({ status: 403, description: 'Forbidden - requires Admin role' })
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get()
  findAll(): any {
    return this.usersService.findAll();
  }

  @ApiOperation({ summary: 'Create a new user' })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @Post()
  createUser(@Body() createUserDto: CreateUserDto): any {
    this.logger.log('createUserDto:', createUserDto);
    return this.usersService.createUser(createUserDto);
  }

  @Get('uuid/:uuid')
  @UseGuards(JwtAuthGuard)
  async getUserbyUUID(@Param('uuid') userId: string) {
    return this.usersService.findOneByUUId(userId);
  }

  // @ApiOperation({ summary: 'Get a user with their roles' })
  // @ApiQuery({ name: 'userId', description: 'ID of the user', example: 1 })
  // @ApiResponse({ status: 200, description: 'Returns user with roles' })
  // @Get('test-relations')
  // testRelations(@Query() query): any {
  //   const userId = query.userId;
  //   return this.usersService.findUserWithRoles(userId);
  // }

  // @ApiOperation({ summary: 'Get role permissions for userId=1, roleId=1 (hardcoded demo)' })
  // @ApiResponse({ status: 200, description: 'Returns role permissions' })
  // @Get('role-permissions')
  // findRolePermissions(): any {
  //   const userId = 1;
  //   const roleId = 1;
  //   return this.usersService.findRolePermissions(userId, roleId);
  // }

  // @ApiOperation({ summary: 'Check CASL authorization for the authenticated user' })
  // @ApiBearerAuth()
  // @ApiQuery({ name: 'roleId', description: 'Role ID', example: 1 })
  // @ApiQuery({ name: 'action', enum: ['manage', 'create', 'read', 'update', 'delete'], example: 'read' })
  // @ApiQuery({ name: 'subjectType', description: 'Subject type name', example: 'Article' })
  // @ApiQuery({ name: 'subjectBody', required: false, description: 'JSON string of subject fields', example: '{"authorId":1}' })
  // @ApiQuery({ name: 'field', required: false, description: 'Subject field to check', example: 'title' })
  // @ApiQuery({ name: 'inverted', required: false, description: 'Check for a forbidden rule', example: false })
  // @ApiResponse({ status: 200, description: 'Authorization result' })
  // @ApiResponse({ status: 401, description: 'Unauthorized' })
  // @ApiResponse({ status: 403, description: 'Forbidden' })
  // @UseGuards(JwtAuthGuard)
  // @Get('check-authorization')
  // checkAuthorization(@Request() req, @Query() query: CheckAuthorizationDto): any {
  //   this.logger.debug('req.user:', req.user);
  //   this.logger.debug('req.params:', req.params);
  //   console.log('req.query:', req.query);

  //   const userId = req.user.userId;

  //   const roleId = query.roleId;
  //   const action = query.action;

  //   const subjectType = query.subjectType;
  //   let subjectBody = {};
  //   if (query.subjectBody !== undefined) {
  //     subjectBody = JSON.parse(query.subjectBody);
  //   }

  //   const field = query.field;
  //   const inverted = query.inverted;
  //   this.logger.debug('subjectBody:', subjectBody);

  //   return this.usersService.checkAuthorization(
  //     userId,
  //     roleId,
  //     action,
  //     subjectBody,
  //     subjectType,
  //     field,
  //     inverted,
  //   );
  // }
}
