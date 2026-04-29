
export enum Resource {
  FoodStations = 'food_stations',
  SleepingPods = 'sleeping_pods',
  BasicHygiene = 'basic_hygiene',
  PrivateCabins = 'private_cabins',
  AdvMedicalBay = 'adv_medical_bay',
  LuxuryO2Pods = 'luxury_o2_pods',
  VIPRecDeck = 'vip_rec_deck',
}

export enum ResourceType {
  Consumption = 'consumption',
  Pax = 'pax'
}

export enum ResourceTracking {
  // For ResourceType.Consumption
  Consumed = 'consumed',
  // For ResourceType.Pax
  Booked = 'booked',
  BookingCanceled = 'booking_canceled',
  InUse = 'in_use',
  UsageCompleted = 'usage_completed',
}