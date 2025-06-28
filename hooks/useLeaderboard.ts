"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import {
  fetchLeaderboard,
  LeaderboardEntry,
  LeaderboardTimeframe,
  LeaderboardType,
} from "@/lib/supabase/fetch-leaderboard";

interface UseLeaderboardReturn {
  leaderboard?: LeaderboardEntry[] | null;
  isLoading: boolean;
  refetch: () => void;
  error?: Error | null;
}

const LIMIT = 50;

export function useLeaderboard(
  type: LeaderboardType,
  timeframe: LeaderboardTimeframe
): UseLeaderboardReturn {
  const {
    data: leaderboard,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ["leaderboard", type, timeframe],
    queryFn: () => fetchLeaderboard(type, timeframe, LIMIT),
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 2,
  });

  return useMemo(() => {
    return {
      leaderboard,
      isLoading,
      refetch,
      error,
    };
  }, [leaderboard, refetch, isLoading, error]);
}
