// src/hooks/react-query/update-resource.ts

import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { 
  type inferredInitiateAccessResourceSchema,
  type inferredUpdateAccessResourceSchema,
 } from '#/types/passengers-resources-manage-access.ts'
import apiClient from "../../api/apiClient.ts";

const initiateAccessResource = async (data: inferredInitiateAccessResourceSchema) => {
  const { id : resourceId, ...restData } = data;
  try {
    const response = await apiClient.post(`/passengers/resources/${resourceId}/initiate-access`, restData);
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error(err.response?.data?.message ?? err.message);
    }
    throw err;
  }
}

const updateAccessResource = async (data: inferredUpdateAccessResourceSchema) => {
  const { id : resourceId, ...restData } = data;
  try {
    const response = await apiClient.patch(`/passengers/resources/${resourceId}/update-access`, restData);
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error(err.response?.data?.message ?? err.message);
    }
    throw err;
  }
}

export function useInitiateAccessResource() {
  return useMutation({
    mutationFn: initiateAccessResource,
  });
}

export function useUpdateAccessResource() {
  return useMutation({
    mutationFn: updateAccessResource,
  });
}