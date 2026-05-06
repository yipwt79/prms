import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { User } from '@app/users/user.entity';
import { PassengerLevels } from '@app/common/data/passenger-level.data';
import { ResourceService } from '@app/resource/resource.service';
import { GetResourceQueryDto } from '@app/resource/get-resource-query.dto';
import { ResourceTrackingService } from '@app/resource/resource-tracking/resource-tracking.service';
import { GetResourceTrackingQueryDto } from '@app/resource/resource-tracking/get-resource-tracking-query.dto';
import { ResourceTrackingStatus } from '@app/common/enums/resource.enum';
import  { ResourceRuleStrategyFactory } from '@app/resource/resource-rule.strategy'
import { ActionAccessDto } from './action-access.dto';

@Injectable()
export class PassengersService {
  private readonly logger = new Logger(PassengersService.name);

  /**
   * constructor
   * @param configService 
   * @param usersRepository 
   */
  constructor(
    private configService: ConfigService,
    private resourceService: ResourceService,
    private resourceTrackingServce: ResourceTrackingService

    // @InjectRepository(User)
    // private usersRepository: Repository<User>,

    // @InjectDataSource('default')
    // private dataSource: DataSource,
  ){
    // const dbUser = this.configService.get<string>('database.username');
    // const dbHost = this.configService.get<string>('database.host');
    // const dbConfig = this.configService.get<DatabaseConfig>('database');
  }

  async getPassengerResources(user: Partial<User>) {
    console.log('PassengerLevels:', PassengerLevels);
    const results = PassengerLevels.filter((elem) => {
      return elem.code === user.passengerLevel
    });

    if (results.length === 0) {
      throw new Error('Invalid passenger level')
    } 
    const userPassengerLevel = results[0];
    console.log('userPassengerLevel:', userPassengerLevel);

    const query = new GetResourceQueryDto();
    query.page = 1;
    query.pageSize = 999;
    query.sortBy = 'name';
    query.sortOrder = 'asc';
    query.filters = {
      codes: userPassengerLevel.resources,
    };

    const resultsGetResource = await this.resourceService.getResource(query);
    // console.log('resultsGetResource:', resultsGetResource);

    return resultsGetResource;
  }

  async getPassengerResourceTrackings(user: User, resourceId: number, status: ResourceTrackingStatus) {
    const query = new GetResourceTrackingQueryDto();
    query.page = 1;
    query.pageSize = 999;
    // query.sortBy = 'name';
    // query.sortOrder = 'asc';
    query.filters = {
      userId: user.id,
      resourceId,
      status
    };

    const result = await this.resourceTrackingServce.getResourceTracking(query);
    console.log('result:', result);

    return result;

  }

  async initiatePassengerResourceAccess(
    user: User, 
    resourceId: number,
    actionAccessDto: ActionAccessDto
  ) {
    // get Resource object via resourceId
    const resource = await this.resourceService.findOne(resourceId);

    if (!resource) throw new Error('Resource not found');
    console.log('resource:', resource);

    // Get the ResourceRuleStrategy, and execute.
    const resourceRule = ResourceRuleStrategyFactory.create(
      resource.code,
      resource,
      actionAccessDto, 
      this.resourceService,
      this.resourceTrackingServce,
    );
    console.log('resourceRule:', resourceRule);

    const validateResult = await resourceRule.validate(user);
    console.log('validateResult:', validateResult);

    if (validateResult?.error) {
      throw new BadRequestException(validateResult?.error);
    }

    return resourceRule.initiateAccess(user);
  }

  async updatePassengerResourceAccess(
    user: User, 
    resourceId: number,
    actionAccessDto: ActionAccessDto
  ) {
    // get Resource object via resourceId
    const resource = await this.resourceService.findOne(resourceId);

    if (!resource) throw new Error('Resource not found');
    console.log('resource:', resource);

    // Get the ResourceRuleStrategy, and execute.
    const resourceRule = ResourceRuleStrategyFactory.create(
      resource.code,
      resource,
      actionAccessDto, 
      this.resourceService,
      this.resourceTrackingServce,
    );
    console.log('resourceRule:', resourceRule);

    const updateAccessResult = await resourceRule.updateAccess(user);

    if (updateAccessResult?.error) { 
      throw new BadRequestException(updateAccessResult?.error);
    }
    return updateAccessResult;
  }

}
