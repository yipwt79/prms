// src/hooks/react-query/update-resource.ts

import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { type inferredUpdateResourceSchema } from '#/types/update-resource.ts'
import apiClient from "../../api/apiClient.ts";

const updateResource = async (data: inferredUpdateResourceSchema) => {
  const { id, ...updateData } = data;
  try {
    const response = await apiClient.patch(`/resource/${id}`, updateData);
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error(err.response?.data?.message ?? err.message);
    }
    throw err;
  }
}

export function useUpdateResource() {
  return useMutation({
    mutationFn: updateResource,
  });
}