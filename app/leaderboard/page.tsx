"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLocalStorage } from "usehooks-ts";

import { Leaderboard } from "@/components/Leaderboard";
import { LeaderboardTypeSelect } from "@/components/LeaderboardTypeSelect";

export default function LeaderboardPage() {
  const router = useRouter();
  const [type, setType] = useLocalStorage<"longest" | "total">(
    "touchgrass-leaderboard-type",
    "total"
  );

  return (
    <div>
      <div className="w-full py-4">
        <div className="px-4 gap-y-2 flex flex-col">
          <button
            onClick={() => router.push("/")}
            className="text-2xl flex gap-x-1 items-center"
          >
            <ChevronLeft /> Back
          </button>
          <h1 className="text-5xl">Leaderboard</h1>
          <LeaderboardTypeSelect type={type} onTypeChange={setType} />
        </div>
        <Leaderboard type={type} />
      </div>
    </div>
  );
}
