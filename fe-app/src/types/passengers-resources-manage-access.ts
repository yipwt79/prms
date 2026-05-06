import { z } from "zod";

export const initiateAccessResourceSchema = z.object({
  id: z.int(),
  resourceTrackingStatus: z 
    .enum(['consumed', 'in_use']),
  eventType: z
    .enum(['initiate-access']),
  qty: z 
    .int()
    .min(1, { message: "Minimum qty 1 is required"})
});

export type inferredInitiateAccessResourceSchema = z.infer<typeof initiateAccessResourceSchema>;

export const updateAccessResourceSchema = z.object({
  id: z.int(),
  resourceTrackingStatus: z 
    .enum(['usage_completed']),
  eventType: z
    .enum(['update-access']),
});

export type inferredUpdateAccessResourceSchema = z.infer<typeof initiateAccessResourceSchema>;

export const manageAccessResourceSchema = z.object({
  id: z.int(),
  resourceTrackingStatus: z 
    .enum(['consumed', 'in_use', 'usage_completed']),
  eventType: z
    .enum(['initiate-access','update-access']),
  qty: z 
    .int()
    .min(1, { message: "Minimum qty 1 is required"})
});

export type inferredManageAccessResourceSchema = z.infer<typeof manageAccessResourceSchema>;
