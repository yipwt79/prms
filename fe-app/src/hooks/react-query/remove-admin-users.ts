// src/hooks/react-query/remove-admin-users.ts

import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { type inferredRemoveAdminUsers } from '#/types/remove-admin-users.ts'
import apiClient from "../../api/apiClient.ts";

const removeAdminUsers = async (data: inferredRemoveAdminUsers) => {
  const updateData = data;
  try {
    const response = await apiClient.patch(`/users/admins`, updateData);
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error(err.response?.data?.message ?? err.message);
    }
    throw err;
  }
}

export function useRemoveAdminUsers() {
  return useMutation({
    mutationFn: removeAdminUsers,
  });
}