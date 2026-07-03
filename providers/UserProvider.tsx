"use client";

import React, {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getUserInfo } from "@/lib/local-storage";
import { UserInfo } from "@/types/user.types";

interface UserContextType {
  user: UserInfo | null;
  isLoading: boolean;
  update: (userInfoUpdates: Partial<UserInfo>) => void;
  reload: () => void;
}

export const UserContext = createContext<UserContextType | undefined>(
  undefined
);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = useCallback(() => {
    const info = getUserInfo();
    setUser(info);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const update = useCallback((userInfoUpdates: Partial<UserInfo>) => {
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, ...userInfoUpdates };
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      update,
      reload: loadUser,
    }),
    [user, isLoading, update, loadUser]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
