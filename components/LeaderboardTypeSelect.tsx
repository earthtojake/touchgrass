interface LeaderboardTypeSelectProps {
  type: "longest" | "total";
  onTypeChange: (type: "longest" | "total") => void;
}

export function LeaderboardTypeSelect({
  type,
  onTypeChange,
}: LeaderboardTypeSelectProps) {
  return (
    <div className="flex w-full">
      <div className="flex bg-[#18320f] bg-opacity-30 rounded-lg p-1 w-full">
        <button
          onClick={() => onTypeChange("total")}
          className={`px-4 py-2 rounded-md transition-all duration-200 text-lg cursor-pointer select-non flex-1 ${
            type === "total"
              ? "bg-white text-[#18320f] shadow-sm"
              : "text-white hover:text-gray-200"
          }`}
        >
          Total Grass Time
        </button>
        <button
          onClick={() => onTypeChange("longest")}
          className={`px-4 py-2 rounded-md transition-all duration-200 text-lg cursor-pointer select-none flex-1 ${
            type === "longest"
              ? "bg-white text-[#18320f] shadow-sm"
              : "text-white hover:text-gray-200"
          }`}
        >
          Longest Session
        </button>
      </div>
    </div>
  );
}
