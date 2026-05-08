import { Controller, Get, Request, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '@app/auth/jwt-auth.guard';
import { RolesGuard } from '@app/auth/roles.guard';
import { Roles } from '@app/common/decorators/roles.decorator';
import { Role } from '@app/common/enums/role.enum';
import { GetAdminResourceSummaryQueryDto } from './get-admin-resource-summary-query.dto';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}
  
  @ApiOperation({ summary: 'Get passenger level summary data' })
  @ApiResponse({ status: 200, description: 'Returns an array of paasenger level summary' })
  @ApiResponse({ status: 403, description: 'Forbidden - requires Admin role' })
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('admin-passenger-level-summary')
  adminPassengerLevelSummary(): Promise<any> {
    return this.analyticsService.adminPassengerLevelSummary();
  }

  @ApiOperation({ summary: 'Get resource summary' })
  @ApiResponse({ status: 200, description: 'Returns summary data per resource' })
  @ApiResponse({ status: 403, description: 'Forbidden - requires Admin role' })
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('admin-resource-summary')
  adminResourceSummary(@Query() query: GetAdminResourceSummaryQueryDto): Promise<any> {
    return this.analyticsService.adminResourceSummary(query);
  }

  @ApiOperation({ summary: 'Get user well-being summary' })
  @ApiResponse({ status: 200, description: 'Returns user well-being data' })
  @UseGuards(JwtAuthGuard)
  @Get('user-well-being-summary')
  userWellBeingSummary(
    @Request() req
  ): Promise<any> {
    return this.analyticsService.userWellBeingSummary(req.user.userData);
  }

  @ApiOperation({ summary: 'Get user nutrition & O2 summary' })
  @ApiResponse({ status: 200, description: 'Returns user nutrition & O2 data' })
  @UseGuards(JwtAuthGuard)
  @Get('user-O2-nutrition-summary')
  userO2NutritionSummary(
    @Request() req
  ): Promise<any> {
    return this.analyticsService.userO2NutritionSummary(req.user.userData);
  }

}
