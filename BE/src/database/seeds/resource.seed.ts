import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { User } from '@app/users/user.entity';
import { Resource } from '@app/resource/resource.entity';
import { ResourceTracking } from '@app/resource/resource-tracking/resource-tracking.entity';
import { Resource as ResourceCode, ResourceType } from '@app/common/enums/resource.enum';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST,
  port: parseInt(process.env.DATABASE_PORT ?? '5432', 10),
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  entities: [User, Resource, ResourceTracking],
  synchronize: false,
});

interface SeedResource {
  name: string;
  description: string;
  code: ResourceCode;
  type: ResourceType;
  initialQty: number;
  currentQty: number;
}

const SEED_RESOURCES: SeedResource[] = [
  {
    name: 'Medical Bay',
    description: 'Basic space healthcare',
    code: ResourceCode.MedicalBay,
    type: ResourceType.Pax,
    initialQty: 200,
    currentQty: 200,
  },
  {
    name: 'Advanced Medical Bay',
    description: 'Get the best healthcare',
    code: ResourceCode.AdvMedicalBay,
    type: ResourceType.Pax,
    initialQty: 100,
    currentQty: 100,
  },
  {
    name: 'Private Cabins',
    description: 'Get a private room',
    code: ResourceCode.PrivateCabins,
    type: ResourceType.Pax,
    initialQty: 200,
    currentQty: 200,
  },
  {
    name: 'O2 Refill Units',
    description: 'Oxygen refill units',
    code: ResourceCode.O2RefillUnits,
    type: ResourceType.Consumption,
    initialQty: 5000,
    currentQty: 5000,
  },
  {
    name: 'VIP Recreational Deck',
    description: 'Enjoy wide open space view',
    code: ResourceCode.VIPRecDeck,
    type: ResourceType.Pax,
    initialQty: 50,
    currentQty: 50,
  },
  {
    name: 'Food Stations',
    description: 'Enjoy your space food supplies',
    code: ResourceCode.FoodStations,
    type: ResourceType.Consumption,
    initialQty: 10000,
    currentQty: 10000,
  },
  {
    name: 'Basic Hygiene Pods',
    description: 'Simple personal cleaning',
    code: ResourceCode.BasicHygienePods,
    type: ResourceType.Pax,
    initialQty: 1000,
    currentQty: 1000,
  },
  {
    name: 'Fitness Center',
    description: 'Do your workouts to get fit',
    code: ResourceCode.FitnessCenter,
    type: ResourceType.Pax,
    initialQty: 500,
    currentQty: 500,
  },
  {
    name: 'Sleeping Pods',
    description: 'Comfortable sleeping pods',
    code: ResourceCode.SleepingPods,
    type: ResourceType.Pax,
    initialQty: 1000,
    currentQty: 1000,
  },
  {
    name: 'Luxury O2 Pods',
    description: 'High quality oxygen relaxation',
    code: ResourceCode.LuxuryO2Pods,
    type: ResourceType.Pax,
    initialQty: 50,
    currentQty: 50,
  },
];

async function seed() {
  console.log('Connecting to database...');
  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(Resource);

  console.log(`Seeding ${SEED_RESOURCES.length} resources...\n`);

  for (const resourceData of SEED_RESOURCES) {
    const existing = await repo.findOne({ where: { code: resourceData.code } });

    if (existing) {
      console.log(`  SKIP  ${resourceData.name} (already exists)`);
      continue;
    }

    const resource = repo.create(resourceData);
    await repo.save(resource);

    console.log(`  OK    ${resourceData.name.padEnd(25)} code=${resourceData.code}  type=${resourceData.type}  qty=${resourceData.initialQty}`);
  }

  await AppDataSource.destroy();
  console.log('\nSeeding complete.');
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
