// src/providers/MainProviders.tsx
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useState } from "react";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data stays fresh for 30s — avoids redundant refetches on fast navigation
        staleTime: 30 * 1000,
        // Cache persists for 5 min after last subscriber unmounts
        gcTime: 5 * 60 * 1000,
        // Don't refetch just because window regained focus
        refetchOnWindowFocus: false,
        // Retry failed requests once with a short delay
        retry: 1,
        retryDelay: 1000,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

export default function MainProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
