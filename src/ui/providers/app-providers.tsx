"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sileo";
import "sileo/styles.css";
import { ApiError } from "@/lib/api/problem";

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (error instanceof ApiError) {
            if (error.status >= 400 && error.status < 500) {
              return false;
            }
            if ([502, 503, 504].includes(error.status)) {
              return failureCount < 2;
            }
          }
          return failureCount < 1;
        },
        retryDelay: (attemptIndex) => Math.min(2000 * 2 ** attemptIndex, 8000),
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster
        position="top-center"
        theme="light"
        options={{
          fill: "#0F172A",
          styles: {
            description: "!text-white/90",
          },
        }}
      />
      {children}
    </QueryClientProvider>
  );
}
