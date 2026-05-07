import { Injectable, Logger, InternalServerErrorException, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from './user.entity';
import { CreateUserDto } from './create-user.dto';
import { UpdateUserDto } from './update-user.dto';
import { GetUsersQueryDto } from './get-users-query.dto';
import * as bcrypt from "bcrypt";


interface DatabaseConfig {
  host: string;
  port: number;
  name: string;
  username: string;
  password: string;
}

interface CreateUserBody {
  fullName: string;
  username: string;
  password: string;
  email?: string;
}


@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  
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

  findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  async getUsers(query: GetUsersQueryDto): Promise<{ users: User[]; pagination: { page: number; pageSize: number; totalCount: number; totalPages: number } }> {
    const { page, pageSize, sortBy = 'id', sortOrder = 'ASC', filters } = query;
    console.log('filters:', filters);

    const qb = this.usersRepository.createQueryBuilder('user');

    if (filters?.fullName) {
      qb.andWhere('user.fullName ILIKE :fullName', { fullName: `%${filters.fullName}%` });
    }

    if (filters?.passengerLevel) {
      qb.andWhere('user.passengerLevel = :passengerLevel', { passengerLevel: filters.passengerLevel });
    }

    if (filters?.role) {
      qb.andWhere(':role = ANY(user.roles)', { role: filters.role });
    }

    const allowedSortFields = ['id', 'fullName', 'username', 'email', 'passengerLevel'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'id';
    const safeSortOrder = sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    qb.orderBy(`user.${safeSortBy}`, safeSortOrder)
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const [users, totalCount] = await qb.getManyAndCount();
    return {
      users,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    };
  }

  findOne(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ 
      where: { id },
    });
  }

  findOneByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ username });
  }

  findOneByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ email });
  }

  findOneByEmailOrUsername(identifier: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: [
        { email: identifier },
        { username: identifier }
      ],
    });
  }

  findOneByUUId(uuid: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ accountUuid: uuid });
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    console.log('createUserDto:', createUserDto);

    if (createUserDto?.username) {
      const userUsernamelResult = await this.findOneByUsername(createUserDto.username);
      if (userUsernamelResult) throw new ConflictException('Username already exists');
    }
    
    if (createUserDto?.email) {
      const userEmailResult = await this.findOneByEmail(createUserDto.email);
      if (userEmailResult) throw new ConflictException('Email already exists');
    }

    const { password, ...rest} = createUserDto;
    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(password, salt);

    const createUserBody: CreateUserBody = {
      ...rest,
      password: hash,
    };
    this.logger.log('createUserBody:', createUserBody);

    return this.usersRepository.save(createUserBody);
  }

  async updateUser(userId: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(userId);
    if (!user) throw new NotFoundException(`User with id ${userId} not found`);

    const { password, username, email, ...rest } = updateUserDto;

    if (username !== undefined) {
      const conflict = await this.usersRepository
        .createQueryBuilder('user')
        .where('user.username = :username AND user.id != :userId', { username, userId })
        .getOne();
      if (conflict) throw new ConflictException('Username already taken by another user');
    }

    if (email !== undefined) {
      const conflict = await this.usersRepository
        .createQueryBuilder('user')
        .where('user.email = :email AND user.id != :userId', { email, userId })
        .getOne();
      if (conflict) throw new ConflictException('Email already taken by another user');
    }

    const updateBody: Partial<User> = { ...rest };
    if (username !== undefined) updateBody.username = username;
    if (email !== undefined) updateBody.email = email;

    if (password) {
      const salt = await bcrypt.genSalt();
      updateBody.password = await bcrypt.hash(password, salt);
    }

    try {
      await this.usersRepository.update(userId, updateBody);
      return this.findOne(userId);
    } catch (error) {
      this.logger.error('Failed to update user', error);
      throw new InternalServerErrorException('Failed to update user');
    }
  }
}
