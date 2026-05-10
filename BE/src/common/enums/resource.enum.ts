
export enum Resource {
  FoodStations = 'food_stations', // desc: Enjoy your space food supplies, type: consumption
  SleepingPods = 'sleeping_pods', // desc: Comfortable sleeping pods, type: pax
  O2RefillUnits = 'o2_refill_units',  // desc: Oxygen refill units, type: consumption
  MedicalBay = 'medical_bay', // desc: Basic space healthcare, type: pax
  BasicHygienePods = 'basic_hygiene_pods',  // desc: Simple personal cleaning, type: pax
  
  FitnessCenter = 'fitness_center', // desc: Do your workouts to get fit, type: pax
  PrivateCabins = 'private_cabins', // desc: Get a private room, type: pax
  AdvMedicalBay = 'adv_medical_bay',  // desc: Get the best healthcare, type: pax
  LuxuryO2Pods = 'luxury_o2_pods',  // desc: High quality oxygen relaxation, type: pax
  VIPRecDeck = 'vip_rec_deck',  // desc: Enjoy wide open space view, type: pax
}

export enum ResourceType {
  Consumption = 'consumption',
  Pax = 'pax'
}

export enum ResourceTrackingStatus {
  // For ResourceType.Consumption
  Consumed = 'consumed',
  // For ResourceType.Pax
  // Booked = 'booked',
  // BookingCanceled = 'booking_canceled',
  InUse = 'in_use',
  UsageCompleted = 'usage_completed',
}