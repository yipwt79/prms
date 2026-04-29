import { Resource } from './enums/resource.enum';
import { PassengerLevel } from './enums/passengerLevel.enum'

const PassengerLevelSilver = {
  name: 'Silver',
  description: 'Base tier access',
  // code: 'PassengerLevelSilver',
  code: PassengerLevel.Silver,
  resources: [
    Resource.FoodStations,
    Resource.SleepingPods,
    Resource.BasicHygiene,
  ]
}

const PassengerLevelGold = {
  name: 'Gold',
  description: 'Enhanced access',
  // code: 'PassengerLevelGold',
  code: PassengerLevel.Gold,
  resources: [
    Resource.PrivateCabins,
    Resource.AdvMedicalBay,
    ...PassengerLevelSilver.resources,
  ],
}

const PassengerLevelPlatinum = {
  name: 'Platinum',
  description: 'Full ship access',
  // code: 'PassengerLevelPlatinum',
  code: PassengerLevel.Platinum,
  resources: [
    Resource.LuxuryO2Pods,
    Resource.VIPRecDeck,
    ...PassengerLevelSilver.resources,
    ...PassengerLevelGold.resources,
  ]
}

export const PassengerLevels = [
  PassengerLevelSilver, PassengerLevelGold, PassengerLevelPlatinum
];
console.log('PassengerLevels:', PassengerLevels);