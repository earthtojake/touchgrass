interface LeaderboardTypeSelectProps {
  type: "longest" | "total";
  onTypeChange: (type: "longest" | "total") => void;
}

export function LeaderboardTypeSelect({
  type,
  onTypeChange,
}: LeaderboardTypeSelectProps) {
  return (
    <div className="flex justify-start mb-4">
      <div className="flex bg-black bg-opacity-30 rounded-lg p-1">
        <button
          onClick={() => onTypeChange("total")}
          className={`px-4 py-2 rounded-md transition-all duration-200 text-sm font-medium ${
            type === "total"
              ? "bg-white text-black shadow-sm"
              : "text-white hover:text-gray-200"
          }`}
        >
          Total Time
        </button>
        <button
          onClick={() => onTypeChange("longest")}
          className={`px-4 py-2 rounded-md transition-all duration-200 text-sm font-medium ${
            type === "longest"
              ? "bg-white text-black shadow-sm"
              : "text-white hover:text-gray-200"
          }`}
        >
          Longest Time
        </button>
      </div>
    </div>
  );
}
