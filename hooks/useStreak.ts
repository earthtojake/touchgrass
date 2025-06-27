"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { fetchFocusSessionStreak } from "@/lib/supabase/fetch-focus-session-streak";

import { useUser } from "./useUser";

interface UseStreakReturn {
  streak?: number | null;
  isLoading: boolean;
  refetch: () => void;
  error?: Error | null;
}

export function useStreak(): UseStreakReturn {
  const { isCreated } = useUser();

  const {
    data: streak,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ["streak"],
    queryFn: fetchFocusSessionStreak,
    enabled: isCreated,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
  });

  return useMemo(() => {
    return {
      streak,
      isLoading,
      refetch,
      error,
    };
  }, [streak, refetch, isLoading, error]);
}
