import { formatDuration } from "@/lib/format-duration";
import {
  LeaderboardEntry,
  LeaderboardType,
} from "@/lib/supabase/fetch-leaderboard";

type Props = {
  type: LeaderboardType;
  data: LeaderboardEntry[];
};

export function LeaderboardTable({ data, type }: Props) {
  return (
    <div className="w-full">
      <table className="w-full text-white">
        <thead>
          <tr className="border-b border-[#18320f]">
            <th className="text-left py-2 px-4 font-normal">Rank</th>
            <th className="text-right py-2 px-4 font-normal">
              {type === "total" ? "Total Time" : "Longest Time"}
            </th>
          </tr>
        </thead>
        <tbody>
          {data?.map((entry, index) => (
            <tr key={entry.userId} className="border-b border-[#18320f]">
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
