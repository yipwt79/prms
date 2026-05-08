import apiClient from "#/api/apiClient";

export const getAdminPassengerLevelSummary = async ({ data }: { data: {} }) => {
  const response = await apiClient.get("/analytics/admin-passenger-level-summary", {
    params: data
  });
  return response.data;
}

export const getAdminResourceSummary = async ({ data }: { data: {
  code: string;
} }) => {
  const response = await apiClient.get("/analytics/admin-resource-summary", {
    params: data
  });
  return response.data;
}

export const getUserWellBeingSummary = async ({ data }: { data: {} }) => {
  const response = await apiClient.get("/analytics/user-well-being-summary", {
    params: data
  });
  return response.data;
}

export const getUserO2NutritionSummary = async ({ data }: { data: {} }) => {
  const response = await apiClient.get("/analytics/user-O2-nutrition-summary", {
    params: data
  });
  return response.data;
}