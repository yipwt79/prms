// src/routes/_unauthenticated/auth/login.tsx
import { useState } from 'react';
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { SubmitHandler } from "react-hook-form";
import { type inferredLoginSchema, loginSchema } from "@/types/login";
import { useLoginUser } from "@/hooks/react-query/login-user";
import { isAxiosError } from 'axios';
import {
  useAuthStore,
  useSetCurrentUser,
  useSetIsAuthenticated,
} from "@/zustand-stores/auth";
// import { GoogleButton } from "@/components/GoogleButton";

export const Route = createFileRoute("/_unauthenticated/auth/login")({
  component: RouteComponent,
});

function RouteComponent() {
  const { mutate: loginUser } = useLoginUser();

  const [serverError, setServerError] = useState<string | null>(null);
  const setIsAuthenticated = useSetIsAuthenticated();
  const setCurrentUser = useSetCurrentUser();
  const navigate = useNavigate();
  
  const isAuthenticated = useAuthStore.getState().isAuthenticated;
  if (isAuthenticated) {
    navigate({ to: "/dashboard", replace: true });
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      // email: "",
      identifier: "",
      password: "",
    },
    resolver: zodResolver(loginSchema),
  });

  const onSubmit: SubmitHandler<inferredLoginSchema> = (data) => {
    loginUser(data, {
      onSuccess: (data) => {
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        navigate({ to: "/dashboard", replace: true });
      },
      onError: (error) => {
        console.log('onError:', error);
        const backendMessage = isAxiosError(error) ? error.response?.data?.message : undefined;
        const message = (Array.isArray(backendMessage) ? backendMessage.join(', ') : backendMessage)
          ?? (error instanceof Error ? error.message : 'Unknown error');
        setServerError(message);
      }
    });
  };

  // const handleGoogleAuth = () => {
  //   window.location.href = `${import.meta.env.VITE_SERVER_URL}/auth/google`;
  // }

  return (
      <div className="w-full max-w-sm mx-auto">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full">
          <div className="space-y-1 w-full">
            <input
              // {...register("email")}
              {...register("identifier", { onChange: () => setServerError(null) })}
              placeholder="Username"
              className={`w-full border p-2 rounded ${
                errors.identifier ? "border-red-500" : ""
              }`}
            />
            {errors.identifier && (
              <p className="text-red-500 text-sm">{errors.identifier.message}</p>
            )}
          </div>
          <div className="space-y-1 w-full">
            <input
              {...register("password", { onChange: () => setServerError(null) })}
              type="password"
              placeholder="Password"
              className={`w-full border p-2 rounded ${
                errors.password ? "border-red-500" : ""
              }`}
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>
          <button
            type="submit"
            className="w-full bg-black text-white p-2 rounded"
          >
            Login
          </button>
        </form>
        {serverError && (
          <p className="text-red-500 text-sm pb-4">{serverError}</p>
        )}
        {/* <div className="mt-4">
          <GoogleButton 
            text="Sign in with Google"
            onClick={() => handleGoogleAuth()}
          />
        </div> */}
        {/* <p className="mt-4">
          Don’t have an account?{" "}
          <Link to="/auth/signup" className="text-red-500">
            Sign Up
          </Link>
        </p> */}
      </div>
  );
}