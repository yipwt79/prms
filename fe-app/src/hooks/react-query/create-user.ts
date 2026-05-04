// src/hooks/react-query/create-user.ts

import { useMutation } from "@tanstack/react-query";
import { type inferredCreateUserSchema } from '#/types/create-user.ts'
import apiClient from "../../api/apiClient.ts";

const createUser = async (data: inferredCreateUserSchema) => {
  const response = await apiClient.post("/users", data);
  console.log('createUser - response:', response);
  return response.data;
}

export function useCreateUser() {
  return useMutation({
    mutationFn: createUser,
  });
}