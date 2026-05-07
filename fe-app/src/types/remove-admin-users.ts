// src/types/current-admin-users.ts

import { z } from "zod";

export const removeAdminUsersSchema = z.object({
  userIdsRemove: z.array(z.number().int()),
});

export type inferredRemoveAdminUsers = z.infer<typeof removeAdminUsersSchema>;