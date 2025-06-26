"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import {
  fetchLongestLeaderboard,
  LongestLeaderboardEntry,
} from "@/lib/supabase/fetch-longest-leaderboard";
import {
  fetchTotalLeaderboard,
  TotalLeaderboardEntry,
} from "@/lib/supabase/fetch-total-leaderboard";

interface UseLeaderboardReturn {
  leaderboard?: LongestLeaderboardEntry[] | TotalLeaderboardEntry[] | null;
  isLoading: boolean;
  error?: Error | null;
}

export function useLeaderboard(
  type: "total" | "longest",
  limit: number = 50
): UseLeaderboardReturn {
  const {
    data: leaderboard,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["leaderboard", type, limit],
    queryFn: async () => {
      switch (type) {
        case "longest":
          return await fetchLongestLeaderboard(limit);
        case "total":
          return await fetchTotalLeaderboard(limit);
      }
    },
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
