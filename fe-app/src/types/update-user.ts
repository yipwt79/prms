// src/types/update-user.ts

import { z } from "zod";
import { PassengerLevel } from "#/common/enums/passengerLevel.enum";

export const updateUserSchema = z.object({
  id: z.int(),
  fullName: z.string().min(1, { message: "Full name is required" }),
  username: z.string().min(1, { message: "Username is required" }),
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .email({ message: "Invalid email address" }),
  password: z
    .string()
    .refine((val) => val === "" || val.length >= 8, {
      message: "Password must be at least 8 characters long",
    })
    .optional(),
  isActive: z
    .boolean(),
  passengerLevel: z 
    .enum(PassengerLevel)
});

export type inferredUpdateUserSchema = z.infer<typeof updateUserSchema>;