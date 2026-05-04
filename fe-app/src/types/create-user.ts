// src/types/current-user.ts

import { z } from "zod";
import { PassengerLevel } from "#/common/enums/passengerLevel.enum";

export const createUserSchema = z.object({
  fullName: z.string().min(1, { message: "Full name is required" }),
  username: z.string().min(1, { message: "Username is required" }),
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" }),
    // .regex(/[A-Z]/, {
    //   message: "Password must contain at least 1 uppercase letter",
    // })
    // .regex(/[a-z]/, {
    //   message: "Password must contain at least 1 lowercase letter",
    // })
    // .regex(/[0-9]/, { message: "Password must contain at least 1 number" })
    // .regex(/[^A-Za-z0-9]/, {
    //   message: "Password must contain at least 1 special character",
    // }),
  passengerLevel: z 
    .enum(PassengerLevel)
});

export type inferredCreateUserSchema = z.infer<typeof createUserSchema>;