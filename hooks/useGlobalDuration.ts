"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { fetchGlobalDuration } from "@/lib/supabase/fetch-global-duration";

interface UseGlobalDurationReturn {
  globalDuration?: number | null;
  isLoading: boolean;
  refetch: () => void;
  error?: Error | null;
}

export function useGlobalDuration(): UseGlobalDurationReturn {
  const {
    data: globalDuration,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ["globalDuration"],
    queryFn: fetchGlobalDuration,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
  });

  return useMemo(() => {
    return {
      globalDuration,
      isLoading,
      refetch,
      error,
    };
  }, [globalDuration, refetch, isLoading, error]);
}
