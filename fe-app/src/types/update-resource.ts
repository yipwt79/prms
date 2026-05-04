// src/types/update-resource.ts

import { z } from "zod";
// import { PassengerLevel } from "#/common/enums/passengerLevel.enum";

export const updateResourceSchema = z.object({
  id: z.int(),
  name: z
    .string()
    .min(1, { message: "Name is required" })
    .optional(),
  description: z
    .string()
    .min(1, { message: "Description is required" })
    .optional(),
  initialQty: z
    .coerce.number()
    .int({ message: "Must be a whole number" })
    .nonnegative({ message: "Must be 0 or greater" })
    .optional(),
  currentQty: z
    .coerce.number()
    .int({ message: "Must be a whole number" })
    .nonnegative({ message: "Must be 0 or greater" })
    .optional(),
}).refine(
  ({ initialQty, currentQty }) =>
    initialQty === undefined || currentQty === undefined || currentQty <= initialQty,
  {
    message: "Current quantity must not exceed initial quantity",
    path: ["currentQty"],
  }
);

export type inferredUpdateResourceSchema = z.infer<typeof updateResourceSchema>;