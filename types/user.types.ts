export interface UserInfo {
  userId: string;
  totalDuration: number;
  lastDuration: number;
  longestDuration: number;
  weeklyDuration: number;
  username?: string | null;
  isPublic: boolean;
  weeklyGoal: number;
}
