// src/types/current-user.ts

export type currentUser = {
  id: string;
  accountUuid: string;
  username: string;
  fullName: string;
  email: string;
  password: string;
  isActive: boolean;
  roles: string[];
  passengerLevel: string;
}
