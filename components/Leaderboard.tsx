import { useLeaderboard } from "@/hooks/useLeaderboard";
import { formatDuration } from "@/lib/format-duration";

type Props = {
  type: "longest" | "total";
};

export function Leaderboard({ type }: Props) {
  const { leaderboard, isLoading, error } = useLeaderboard(type, 50); // Get top 50

  if (isLoading) return <div className="py-2 px-4">Loading...</div>;
  if (error) return <div className="py-2 px-4">Error: {error.message}</div>;

  return (
    <div className="w-full">
      <table className="w-full text-white">
        <thead>
          <tr className="border-b border-gray-600">
            <th className="text-left py-2 px-4 font-semibold">Rank</th>
            <th className="text-right py-2 px-4 font-semibold">
              {type === "total" ? "Total Time" : "Longest Session"}
            </th>
          </tr>
        </thead>
        <tbody>
          {leaderboard?.map((entry, index) => (
            <tr key={entry.userId} className="border-b border-gray-700">
              <td className="py-2 px-4">
                #{index + 1} {entry.username}
              </td>
              <td className="py-2 px-4 text-right">
                {formatDuration(entry.duration)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
