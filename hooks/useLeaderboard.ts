"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import {
  getLeaderboard,
  LeaderboardEntry,
} from "@/lib/supabase/get-leaderboard";

interface UseLeaderboardReturn {
  leaderboard?: LeaderboardEntry[] | null;
  isLoading: boolean;
  error?: Error | null;
}

export function useLeaderboard(limit: number = 10): UseLeaderboardReturn {
  const {
    data: leaderboard,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["leaderboard", limit],
    queryFn: () => getLeaderboard(limit),
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 2,
    refetchOnWindowFocus: true,
  });

  console.log("leaderboard", leaderboard);

  return useMemo(() => {
    return {
      leaderboard,
      isLoading,
      error,
    };
  }, [leaderboard, isLoading, error]);
}
