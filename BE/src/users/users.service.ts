import { HttpException, Injectable, Logger, InternalServerErrorException, ConflictException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, UpdateResult } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from './user.entity';
import { CreateUserDto } from './create-user.dto';
import { UpdateUserDto } from './update-user.dto';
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

interface UpdateUserBody {
  email?: string;
  fullName?: string;
  password?: string;
  refreshToken?: string;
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
      console.log('userUsernamelResult:', userUsernamelResult);
      if (userUsernamelResult) throw new ConflictException('Username already exists');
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

  async update(userId: number, updateUserDto: UpdateUserDto): Promise<UpdateResult | null> {
    const { password, ...rest} = updateUserDto;
    const updateUserBody: UpdateUserBody = {
      ...rest,
    };
    console.log('updateUserBody', updateUserBody);
    this.logger.log('updateUserBody:', updateUserBody);

    return this.usersRepository.update(userId, updateUserBody);
  }
}
