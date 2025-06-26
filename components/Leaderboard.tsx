import { useLeaderboard } from "@/hooks/useLeaderboard";
import { formatDuration } from "@/lib/format-duration";

export function Leaderboard() {
  const { leaderboard, isLoading, error } = useLeaderboard(5); // Get top 5

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="w-full">
      {leaderboard?.map((entry) => (
        <div key={entry.userId} className="text-2xl text-white">
          {entry.username}: {formatDuration(entry.longestSessionDuration)}
        </div>
      ))}
    </div>
  );
}
