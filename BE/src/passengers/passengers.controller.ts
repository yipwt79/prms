import { Controller, Get, Post, Patch, Body, Logger, UseGuards, Query, Param, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { PassengersService } from './passengers.service';
import { JwtAuthGuard } from '@app/auth/jwt-auth.guard';
import { GetPassengerResourceTrackingsDto } from './get-passenger-resourceTrackings.dto';
import { ActionAccessDto } from './action-access.dto';

@ApiTags('passengers')
@Controller('passengers')
export class PassengersController {
  private readonly logger = new Logger(PassengersController.name);

  constructor(private passengersService: PassengersService) {}

  @Get('resources')
  @UseGuards(JwtAuthGuard)
  async getPassengerResources(
    @Request() req
  ) {
    console.log('req.user:', req.user);
    return this.passengersService.getPassengerResources(req.user.userData);
  }

  @Get('resource-trackings')
  @UseGuards(JwtAuthGuard)
  async getPassengerResourceTrackings(
    @Request() req,
    @Query() query: GetPassengerResourceTrackingsDto
  ) {
    const resourceId = query.resourceId;
    const status = query.status;
    console.log('req.user:', req.user);
    return this.passengersService.getPassengerResourceTrackings(
      req.user.userData,
      resourceId,
      status
    );
  }

  @Post('resources/:resourceId/initiate-access')
  @UseGuards(JwtAuthGuard)
  async initiatePassengerResourceAccess(
    @Request() req,
    @Param('resourceId') resourceId: string, 
    @Body() actionAccessDto: ActionAccessDto
  ) {    
    console.log('actionAccessDto:', actionAccessDto);
    console.log('req.user:', req.user);

    return this.passengersService.initiatePassengerResourceAccess(
      req.user.userData, 
      +resourceId,
      actionAccessDto);

  }

  @Patch('resources/:resourceId/update-access')
  @UseGuards(JwtAuthGuard)
  async updatePassengerResourceAccess(
    @Request() req,
    @Param('resourceId') resourceId: string, 
    @Body() actionAccessDto: ActionAccessDto
  ) {    
    console.log('actionAccessDto:', actionAccessDto);
    console.log('req.user:', req.user);

    return this.passengersService.updatePassengerResourceAccess(
      req.user.userData, 
      +resourceId,
      actionAccessDto);

  }
}
