// import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import apiClient from "#/api/apiClient";
import { type User } from "./users";
import { ResourceTrackingStatus} from "#/common/enums/resource.enum";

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
  id: number;
  status: ResourceTrackingStatus;
  user: User;
  resource: Resource;
  userId: number;
  resourceId: number;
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

type PassengerResourceQueryParams = {
  
};

type PassengerResourceTrackingQueryParams = {
  status?: string;
  resourceId?: number;
}

type ResourceTrackingQueryParams = {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: {
    status?: ResourceTrackingStatus;
    userId?: number;
    resourceId?: number;
  }
}

export const getResources = async ({ data }: { data: ResourceQueryParams }) => {
  const response = await apiClient.get("/resource/list", {
    params: data
  });
  return response.data;
}

export const getPassengerResources = async ({ data }: { data: PassengerResourceQueryParams }) => {
  const response = await apiClient.get("/passengers/resources", {
    params: data
  });
  return response.data;
}

export const getPassengerResourceTrackings = async ({ data }: { data: PassengerResourceTrackingQueryParams }) => {
  const response = await apiClient.get("/passengers/resource-trackings", {
    params: data
  });
  return response.data;
}

export const getResourceTrackings = async ({ data }: { data: ResourceTrackingQueryParams }) => {
  const response = await apiClient.get("/resource-tracking/list", {
    params: data
  });
  return response.data;
}