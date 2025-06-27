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
  refetch: () => void;
  error?: Error | null;
}

const LIMIT = 50;

export function useLeaderboard(
  type: "total" | "longest"
): UseLeaderboardReturn {
  const {
    data: leaderboard,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ["leaderboard", type],
    queryFn: async () => {
      switch (type) {
        case "longest":
          return await fetchLongestLeaderboard(LIMIT);
        case "total":
          return await fetchTotalLeaderboard(LIMIT);
      }
    },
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
