import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '@app/users/user.entity';
import { ResourceTracking } from '@app/resource/resource-tracking/resource-tracking.entity';
import { Resource } from '@app/resource/resource.entity';
import { Role } from '@app/common/enums/role.enum';
import { PassengerLevel } from '@app/common/enums/passengerLevel.enum';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST,
  port: parseInt(process.env.DATABASE_PORT ?? '5432', 10),
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  entities: [User, ResourceTracking, Resource],
  synchronize: false,
});

interface SeedUser {
  fullName: string;
  username: string;
  email: string;
  password: string;
  roles: Role[];
  passengerLevel: PassengerLevel;
  isActive: boolean;
}

const SEED_USERS: SeedUser[] = [
  // 3 users with both Admin + User roles
  {
    fullName: 'Alice Johnson',
    username: 'alice.johnson',
    email: 'alice.johnson@example.com',
    password: 'Admin@1234',
    roles: [Role.Admin, Role.User],
    passengerLevel: PassengerLevel.Platinum,
    isActive: true,
  },
  {
    fullName: 'Bob Martinez',
    username: 'bob.martinez',
    email: 'bob.martinez@example.com',
    password: 'Admin@1234',
    roles: [Role.Admin, Role.User],
    passengerLevel: PassengerLevel.Gold,
    isActive: true,
  },
  {
    fullName: 'Carol White',
    username: 'carol.white',
    email: 'carol.white@example.com',
    password: 'Admin@1234',
    roles: [Role.Admin, Role.User],
    passengerLevel: PassengerLevel.Platinum,
    isActive: true,
  },
  // 7 regular users
  {
    fullName: 'David Chen',
    username: 'david.chen',
    email: 'david.chen@example.com',
    password: 'User@1234',
    roles: [Role.User],
    passengerLevel: PassengerLevel.Gold,
    isActive: true,
  },
  {
    fullName: 'Eve Thompson',
    username: 'eve.thompson',
    email: 'eve.thompson@example.com',
    password: 'User@1234',
    roles: [Role.User],
    passengerLevel: PassengerLevel.Silver,
    isActive: true,
  },
  {
    fullName: 'Frank Nguyen',
    username: 'frank.nguyen',
    email: 'frank.nguyen@example.com',
    password: 'User@1234',
    roles: [Role.User],
    passengerLevel: PassengerLevel.Silver,
    isActive: true,
  },
  {
    fullName: 'Grace Kim',
    username: 'grace.kim',
    email: 'grace.kim@example.com',
    password: 'User@1234',
    roles: [Role.User],
    passengerLevel: PassengerLevel.Gold,
    isActive: true,
  },
  {
    fullName: 'Henry Patel',
    username: 'henry.patel',
    email: 'henry.patel@example.com',
    password: 'User@1234',
    roles: [Role.User],
    passengerLevel: PassengerLevel.Silver,
    isActive: true,
  },
  {
    fullName: 'Iris O\'Brien',
    username: 'iris.obrien',
    email: 'iris.obrien@example.com',
    password: 'User@1234',
    roles: [Role.User],
    passengerLevel: PassengerLevel.Platinum,
    isActive: true,
  },
  {
    fullName: 'Jack Wilson',
    username: 'jack.wilson',
    email: 'jack.wilson@example.com',
    password: 'User@1234',
    roles: [Role.User],
    passengerLevel: PassengerLevel.Silver,
    isActive: false,
  },
];

async function seed() {
  console.log('Connecting to database...');
  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(User);

  console.log(`Seeding ${SEED_USERS.length} users...\n`);

  for (const userData of SEED_USERS) {
    const existing = await repo.findOne({
      where: [{ username: userData.username }, { email: userData.email }],
    });

    if (existing) {
      console.log(`  SKIP  ${userData.username} (already exists)`);
      continue;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    const user = repo.create({ ...userData, password: hashedPassword });
    await repo.save(user);

    const roleLabel = userData.roles.join(', ');
    console.log(`  OK    ${userData.username.padEnd(20)} roles=[${roleLabel}]  level=${userData.passengerLevel}`);
  }

  await AppDataSource.destroy();
  console.log('\nSeeding complete.');
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
