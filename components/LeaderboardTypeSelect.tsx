import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LeaderboardType } from "@/lib/supabase/fetch-leaderboard";

interface LeaderboardTypeSelectProps {
  type: LeaderboardType;
  onTypeChange: (type: LeaderboardType) => void;
  className?: string;
}

export function LeaderboardTypeSelect({
  type,
  onTypeChange,
  className,
}: LeaderboardTypeSelectProps) {
  return (
    <Tabs
      value={type}
      onValueChange={(value) => onTypeChange(value as LeaderboardType)}
      className={className}
    >
      <TabsList className="flex bg-[#18320f] p-1 w-full h-auto">
        <TabsTrigger
          value="longest"
          className="flex-1 px-4 py-2 transition-all duration-200 text-lg cursor-pointer select-none data-[state=active]:bg-white data-[state=active]:text-[#18320f] data-[state=active]:shadow-sm data-[state=inactive]:text-white data-[state=inactive]:hover:text-gray-200"
        >
          Longest Time
        </TabsTrigger>
        <TabsTrigger
          value="total"
          className="flex-1 px-4 py-2 transition-all duration-200 text-lg cursor-pointer select-none data-[state=active]:bg-white data-[state=active]:text-[#18320f] data-[state=active]:shadow-sm data-[state=inactive]:text-white data-[state=inactive]:hover:text-gray-200"
        >
          Total Time
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
