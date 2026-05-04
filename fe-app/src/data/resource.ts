// import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import apiClient from "#/api/apiClient";
import { type User } from "./users";
import { ResourceTracking as ResourceTrackingStatus } from "#/common/enums/resource.enum";

export type Resource = {
  id: number
  name: string
  description: string
  code: string
  type: 'pax' | 'consumption'
  initialQty: number
  currentQty: number
  // resourceTrackings: string[]
}

export type ResourceTracking = {
  id: number
  status: ResourceTrackingStatus
  user: User
  resource: Resource

}

// Define the type for the data parameter
type ResourceQueryParams = {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: {
      name?: string;
      code?: string;
      type?: string;
  };
};

export const getResources = async ({ data }: { data: ResourceQueryParams }) => {
  const response = await apiClient.get("/resource/list", {
    params: data
  });
  return response.data;
}