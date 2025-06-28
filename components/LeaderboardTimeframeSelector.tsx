import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { LeaderboardTimeframe } from "@/lib/supabase/fetch-leaderboard";
import { cn } from "@/lib/utils";

interface LeaderboardTimeframeSelectorProps {
  timeframe: LeaderboardTimeframe;
  onTimeframeChange: (timeframe: LeaderboardTimeframe) => void;
  className?: string;
}

export function LeaderboardTimeframeSelector({
  timeframe,
  onTimeframeChange,
  className,
}: LeaderboardTimeframeSelectorProps) {
  return (
    <Select value={timeframe} onValueChange={onTimeframeChange}>
      <SelectTrigger
        className={cn(
          "!h-auto w-full bg-[#18320f] border-none text-white text-lg rounded-lg transition-all duration-200 cursor-pointer select-none shadow-none focus:ring-0 focus:ring-offset-0 data-[placeholder]:text-white",
          className
        )}
      >
        {timeframe === "all" ? "All" : timeframe === "week" ? "1W" : "1D"}
      </SelectTrigger>
      <SelectContent className="bg-[#18320f] border-[#18320f] text-white">
        <SelectItem
          value="day"
          className="text-white focus:bg-[#18320f] focus:text-white cursor-pointer"
        >
          1 day
        </SelectItem>
        <SelectItem
          value="week"
          className="text-white focus:bg-[#18320f] focus:text-white cursor-pointer"
        >
          1 week
        </SelectItem>
        <SelectItem
          value="all"
          className="text-white focus:bg-[#18320f] focus:text-white cursor-pointer"
        >
          All time
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
