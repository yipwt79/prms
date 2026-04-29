// enum Direction { Up, Down, Left, Right };

import { Res } from "@nestjs/common";

// enum UserRole {
//   Admin = 'ADMIN',
//   Editor = 'EDITOR',
//   Viewer = 'VIEWER'
// };

// // usage
// let move: Direction = Direction.Up;
// let role: UserRole = UserRole.Admin;

// console.log('move:', move);
// console.log('role:', role);

// console.log(Object.keys(Direction).filter(k => isNaN(Number(k))));
// console.log(Object.values(Direction).filter(v => typeof v === 'number'));

// console.log(Object.keys(UserRole));
// console.log(Object.values(UserRole));

enum Resource {
  FoodStations = 'food_stations',
  SleepingPods = 'sleeping_pods',
  BasicHygiene = 'basic_hygiene',
  PrivateCabins = 'private_cabins',
  AdvMedicalBay = 'adv_medical_bay',

  LuxuryO2Pods = 'luxury_o2_pods',
  VIPRecDeck = 'vip_rec_deck',
}

enum PassengerLevel {
  Silver = 'PassengerLevelSilver',
  Gold = 'PassengerLevelGold',
  Platinum = 'PassengerLevelPlatinum'
}

enum ResourceType {
  Consumption = 'consumption',
  Pax = 'pax'
}

const PassengerLevelSilver = {
  name: 'Silver',
  description: 'Base tier access',
  code: 'PassengerLevelSilver',
  resources: [
    Resource.FoodStations,
    Resource.SleepingPods,
    Resource.BasicHygiene,
  ]
}
// console.log(PassengerLevelSilver.resources)

const PassengerLevelGold = {
  name: 'Gold',
  description: 'Enhanced access',
  code: 'PassengerLevelGold',
  resources: [
    Resource.PrivateCabins,
    Resource.AdvMedicalBay,
    ...PassengerLevelSilver.resources,
  ],
}

const PassengerLevelPlatinum = {
  name: 'Platinum',
  description: 'Full ship access',
  code: 'PassengerLevelPlatinum',
  resources: [
    Resource.LuxuryO2Pods,
    Resource.VIPRecDeck,
    ...PassengerLevelSilver.resources,
    ...PassengerLevelGold.resources,
  ]
}

const PassengerLevels = [
  PassengerLevelSilver, PassengerLevelGold, PassengerLevelPlatinum
];
console.log('PassengerLevels:', PassengerLevels);

const resources = [
  {
    id: 1, 
    name: 'Food Stations',
    description: 'Enjoy your space-bound food supplies',
    code: Resource.FoodStations,
    type: ResourceType.Consumption,
    initialQty: 100,
    currentQty: 100,
  },
  {
    id: 1, 
    name: 'Sleeping Pods',
    description: 'Comfortable sleeping pods',
    code: Resource.SleepingPods,
    type: ResourceType.Pax,
    initialQty: 10,
    currentQty: 10,
  },
]

// If using TypeORM
const passengerLevels = [
  {
    name: 'Silver',
    code: 'PassengerLevelSilver',
    resources: [
      Resource.FoodStations,
      Resource.SleepingPods,
      Resource.BasicHygiene,
    ]
  },
  {
    name: 'Gold',
    description: 'Enhanced access',
    code: 'PassengerLevelGold',
    resources: [
      Resource.PrivateCabins,
      Resource.AdvMedicalBay,
      PassengerLevel.Silver,
    ],
  },
  {
    name: 'Platinum',
    description: 'Full ship access',
    code: 'PassengerLevelPlatinum',
    resources: [
      Resource.LuxuryO2Pods,
      Resource.VIPRecDeck,
      PassengerLevel.Silver,
      PassengerLevel.Gold,
    ]
  }
]

const fnCombine = (arr: any) =>  {
  const results = [];

  for(let i=0; i < arr.length; i++) {
    if (arr[i] === PassengerLevel.Silver) {
      results.push(...PassengerLevelSilver.resources);
    } else if (arr[i] === PassengerLevel.Gold) {
      results.push(...PassengerLevelGold.resources);
    } else {
      results.push(arr[i]);
    }
  }
  
  return results;
}

const passengerLevelsFinal = passengerLevels.map((item) => {
  const { resources, ...rest } = item;

  return {
    ...rest,
    resources: fnCombine(resources)
  };
});
// console.log('passengerLevelsFinal:', passengerLevelsFinal);

// console.log(Object.keys(Resource));
// console.log(Object.values(Resource));

// console.log('PassengerLevelSilver:', PassengerLevelSilver);
// console.log('PassengerLevelGold:', PassengerLevelGold);
// console.log('PassengerLevelPlatinum:', PassengerLevelPlatinum);

// console.log('resources:', resources);