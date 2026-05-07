// src/types/current-admin-users.ts

import { z } from "zod";

export const createAdminUsersSchema = z.object({
  userIds: z.array(z.number().int()),
});

export type inferredCreateAdminUsers = z.infer<typeof createAdminUsersSchema>;