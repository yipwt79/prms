// src/hooks/react-query/create-admin-users.ts

import { useMutation } from "@tanstack/react-query";
import { type inferredCreateAdminUsers } from '#/types/create-admin-users.ts'
import apiClient from "../../api/apiClient.ts";

const createAdminUsers = async (data: inferredCreateAdminUsers) => {
  const response = await apiClient.post("/users/admins", data);
  console.log('createAdminUsers - response:', response);
  return response.data;
}

export function useCreateAdminUsers() {
  return useMutation({
    mutationFn: createAdminUsers,
  });
}