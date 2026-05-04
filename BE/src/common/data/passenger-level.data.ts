import { Resource } from "../enums/resource.enum";

const PassengerLevelSilver = {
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

export const PassengerLevels = [
  PassengerLevelSilver, PassengerLevelGold, PassengerLevelPlatinum
];
