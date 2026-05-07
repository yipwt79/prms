// import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import apiClient from "#/api/apiClient";

export type User = {
  id: number
  accountUuid: string
  fullName: string
  userName: string
  email: number
  password: number
  isActive: boolean
  refreshToken: string
  roles: string[]
  passengerLevel: string
}

// Define the type for the data parameter
type UserQueryParams = {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: {
      fullName?: string;
      passengerLevel?: string;
      role?: string;
  };
};

export const getUsers = async ({ data }: { data: UserQueryParams }) => {
  // console.log('getUsers data:', data);
  const response = await apiClient.get("/users/list", {
    params: data
  });
  // console.log('response.data:', response.data);
  return response.data;
}