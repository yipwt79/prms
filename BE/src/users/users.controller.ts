import {
  Controller,
  Get,
  Post,
  Patch,
  Logger,
  Request,
  Body,
  Query,
  UseGuards,
  Param,
  ParseIntPipe,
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
import { UpdateUserDto } from './update-user.dto';
import { GetUsersQueryDto } from './get-users-query.dto';
import { ParseUsersQueryPipe } from './parse-users-query.pipe';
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
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post()
  createUser(@Body() createUserDto: CreateUserDto): any {
    this.logger.log('createUserDto:', createUserDto);
    return this.usersService.createUser(createUserDto);
  }

  @ApiOperation({ summary: 'Get paginated, sorted, and filtered users' })
  @ApiResponse({ status: 200, description: 'Returns paginated users' })
  @ApiResponse({ status: 403, description: 'Forbidden - requires Admin role' })
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('list')
  getUsers(@Query(ParseUsersQueryPipe) query: GetUsersQueryDto) {
    console.log('query:', query);
    return this.usersService.getUsers(query);
  }

  @Get('uuid/:uuid')
  @UseGuards(JwtAuthGuard)
  async getUserbyUUID(@Param('uuid') userId: string) {
    return this.usersService.findOneByUUId(userId);
  }

  @ApiOperation({ summary: 'Update a user by ID' })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiResponse({ status: 403, description: 'Forbidden - requires Admin role' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 409, description: 'Username or email already taken' })
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Patch(':id')
  updateUser(@Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.updateUser(id, updateUserDto);
  }

}
