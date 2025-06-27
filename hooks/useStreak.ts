"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { MIN_SESSION_DURATION_SECONDS } from "@/configs/focus-session";
import { fetchFocusSessionStreak } from "@/lib/supabase/fetch-focus-session-streak";

import { useUser } from "./useUser";

interface UseStreakReturn {
  streak?: number | null;
  isLoading: boolean;
  refetch: () => void;
  error?: Error | null;
}

export function useStreak(): UseStreakReturn {
  const { user, isAuthenticated } = useUser();

  const isUserCreated =
    isAuthenticated &&
    !!user &&
    user.totalDuration >= MIN_SESSION_DURATION_SECONDS;

  const {
    data: streak,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ["streak"],
    queryFn: fetchFocusSessionStreak,
    enabled: isUserCreated,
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
