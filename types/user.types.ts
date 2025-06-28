export interface UserInfo {
  userId: string;
  totalDuration: number;
  lastDuration: number;
  longestDuration: number;
  username?: string | null;
  isPublic: boolean;
}
