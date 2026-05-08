import { Resource } from "../enums/resource.enum";

export const PassengerLevelSilver = {
  name: 'Silver',
  description: 'Base tier access',
  code: 'PassengerLevelSilver',
  resources: [
    Resource.O2RefillUnits,
    Resource.MedicalBay,
    Resource.FitnessCenter,
    Resource.FoodStations,
    Resource.SleepingPods,
    Resource.BasicHygienePods,
  ],
  resourcesDisplay: [
    'Food Stations',
    'O2 Refill Units',
    'Medical Bay',
    'Fitness Center',
    'Sleeping Pods',
    'Basic Hygiene Pods',
  ]
}
// console.log(PassengerLevelSilver.resources)

export const PassengerLevelGold = {
  name: 'Gold',
  description: 'Enhanced access',
  code: 'PassengerLevelGold',
  resources: [
    Resource.PrivateCabins,
    Resource.AdvMedicalBay,
    ...PassengerLevelSilver.resources,
  ],
  resourcesDisplay: [
    'Private Cabins',
    'Advanced Medical Bay',
    '+ All Silver'
  ]
}

export const PassengerLevelPlatinum = {
  name: 'Platinum',
  description: 'Full ship access',
  code: 'PassengerLevelPlatinum',
  resources: [
    Resource.LuxuryO2Pods,
    Resource.VIPRecDeck,
    ...PassengerLevelSilver.resources,
    ...PassengerLevelGold.resources,
  ],
  resourcesDisplay: [
    'Luxury O2 Pods',
    'VIP Recreational Deck',
    '+ All Gold & Silver'
  ]
}

export const PassengerLevels = [
  PassengerLevelSilver, PassengerLevelGold, PassengerLevelPlatinum
];
