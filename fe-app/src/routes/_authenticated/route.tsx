// src/routes/_authenticated/route.tsx

import {
  createFileRoute,
  Outlet,
  useMatchRoute,
  Link,
  useNavigate,
  redirect,
} from "@tanstack/react-router";
import { useLogoutUser } from "../../hooks/react-query/logout-user";
import {
  useAuthStore,
  useSetCurrentUser,
  useSetIsAuthenticated,
} from "../../zustand-stores/auth";
import apiClient from "../../api/apiClient";

export const Route = createFileRoute("/_authenticated")({
  ssr: false, // boolean, 'data-only'
  beforeLoad: async ({ search }) => {
    // console.log('zustand state:', useAuthStore.getState());
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    
    const userId = (search as { userId?: string }).userId;
    // console.log('isAuthenticated:', isAuthenticated);
    // console.log('userId:', userId);

    // Handle Google OAuth callback
    if (userId && !isAuthenticated) {
      try {
        const response = await apiClient.get(`/users/uuid/${userId}`);
        useAuthStore.setState({
          isAuthenticated: true,
          currentUser: response.data,
        });
        window.location.href = "/dashboard";
        return;
      } catch (error) {
        console.error("Error setting user data:", error);
        throw redirect({
          to: "/",
          replace: true,
        });
      }
    }

    // Regular auth check
    if (!isAuthenticated) {
      throw redirect({
        to: "/",
        replace: true,
      });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const matchRoute = useMatchRoute();
  const { mutate: logout } = useLogoutUser();
  const navigate = useNavigate();
  const setIsAuthenticated = useSetIsAuthenticated();
  const setCurrentUser = useSetCurrentUser();

  const handleLogout = () => {
    //setIsAuthenticated(false);
    logout(undefined, {
      onSuccess: () => {
        setCurrentUser(null);
        setIsAuthenticated(false);
        navigate({ to: "/" });
      },
    });
  };
  return (
    <>
      <Outlet />
    </>

  );
}