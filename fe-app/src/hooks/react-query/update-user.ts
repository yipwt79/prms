// src/hooks/react-query/update-user.ts

import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { type inferredUpdateUserSchema } from '#/types/update-user.ts'
import apiClient from "../../api/apiClient.ts";

const updateUser = async (data: inferredUpdateUserSchema) => {
  const { id, ...updateData } = data;
  try {
    const response = await apiClient.patch(`/users/${id}`, updateData);
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error(err.response?.data?.message ?? err.message);
    }
    throw err;
  }
}

export function useUpdateUser() {
  return useMutation({
    mutationFn: updateUser,
  });
}