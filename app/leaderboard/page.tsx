"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import { Leaderboard } from "@/components/Leaderboard";

export default function LeaderboardPage() {
  const router = useRouter();

  return (
    <div>
      <div className="w-full py-4">
        <div className="px-4">
          <button
            onClick={() => router.push("/")}
            className="text-2xl flex gap-x-1 items-center"
          >
            <ChevronLeft /> Back
          </button>
        </div>
        <div className="px-4 py-2">
          <h1 className="text-5xl">Leaderboard</h1>
        </div>
        <Leaderboard />
      </div>
    </div>
  );
}
