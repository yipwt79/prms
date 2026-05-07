import { Injectable, Logger, BadRequestException, InternalServerErrorException, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../user.entity';
import { DatabaseConfig } from '@app/config/database';
import { Role } from '@app/common/enums/role.enum';

@Injectable()
export class AdminsService {
  private readonly logger = new Logger(AdminsService.name);

  /**
   * constructor
   * @param configService 
   * @param usersRepository 
   */
  constructor(
    private configService: ConfigService,

    @InjectRepository(User)
    private usersRepository: Repository<User>,

    @InjectDataSource('default')
    private dataSource: DataSource,
  ){
    const dbUser = this.configService.get<string>('database.username');
    const dbHost = this.configService.get<string>('database.host');
    const dbConfig = this.configService.get<DatabaseConfig>('database');
  }

  async findExistingAdmins(): Promise<User[]> {
    return this.usersRepository
      .createQueryBuilder('user')
      .where(':role = ANY(user.roles)', { role: Role.Admin })
      .getMany();
  }

  async createAdminUsers(userIds: number[]) {
    const adminResults = await this.findExistingAdmins();
    console.log('adminResults:', adminResults);

    // Validation rule 1: Not exceed three admins at one time
    if (userIds.length + adminResults.length > 3) {
      throw new BadRequestException("Total admin users must not exceed three");
    }

    // Validation rule 2: Can't add user already added to the list.
    for (const userId of userIds) {
      const resultFilter = adminResults.filter((user) => {
        return user.id === userId;
      });

      if (resultFilter.length > 0) {
        const names = [];
        resultFilter.forEach((item) => {
          names.push(item.fullName)
        });
        throw new BadRequestException(`Users already added with names: ${names.join(", ")}`);
      }
    }

    // Process adding list of user to admin roles
    await this.usersRepository
      .createQueryBuilder()
      .update(User)
      .set({ roles: [Role.User, Role.Admin] })
      .whereInIds(userIds)
      .execute();

    return {
      message: "Admin users added"
    }
  }

  async updateAdminUsers(currentUser: User, userIdsRemove: number[]) {
    // Validation rule 1: current user not in the list.
    if (userIdsRemove.includes(currentUser.id)) {
      throw new BadRequestException("Current user must not be in removal list");
    }

    // Processing removing admin role from the list.
    await this.usersRepository
      .createQueryBuilder()
      .update(User)
      .set({ roles: [Role.User] })
      .whereInIds(userIdsRemove)
      .execute();

    return {
      message: "Admin user removed"
    }
  }
}
