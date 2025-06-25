import { createBrowserClient } from "@/lib/supabase/client";
import { getFocusStats } from "@/lib/supabase/get-focus-stats";
import { useState, useEffect } from "react";

interface FocusStats {
  totalDuration: number;
  lastDuration: number;
  longestDuration: number;
}

export function useFocusStats() {
  const [stats, setStats] = useState<FocusStats>({
    totalDuration: 0,
    lastDuration: 0,
    longestDuration: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    const supabase = createBrowserClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session) {
      // load from db
      try {
        setLoading(true);
        setError(null);

        const stats = await getFocusStats();

        setStats(stats);
      } catch (err) {
        console.error("Error fetching focus stats:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    } else {
      // load from local storage
      const statsStr = localStorage.getItem("touchgrass-stats");
      const statsRaw = statsStr ? JSON.parse(statsStr) : null;
      const stats: FocusStats | null =
        statsRaw &&
        typeof statsRaw === "object" &&
        "totalDuration" in statsRaw &&
        "lastDuration" in statsRaw &&
        "longestDuration" in statsRaw
          ? {
              totalDuration: +statsRaw.totalDuration,
              lastDuration: +statsRaw.lastDuration,
              longestDuration: +statsRaw.longestDuration,
            }
          : {
              totalDuration: 0,
              lastDuration: 0,
              longestDuration: 0,
            };

      setStats(stats);
      setLoading(false);
      setError(null);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    stats,
    loading,
    error,
    setStats,
  };
}
