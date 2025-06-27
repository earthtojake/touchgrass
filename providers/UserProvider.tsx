"use client";

import { Session } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import React, {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useLocalStorage } from "usehooks-ts";

import { createBrowserClient } from "@/lib/supabase/client";
import { fetchUserInfo } from "@/lib/supabase/fetch-user-info";
import { UserInfo } from "@/types/user.types";

interface UserContextType {
  user?: UserInfo | null;
  isAuthenticated: boolean;
  isCreated: boolean;
  isLoading: boolean;
  error?: Error | null;
  update: (userInfoUpdates: Partial<UserInfo>) => void;
}

const EMPTY_USER_INFO: UserInfo = {
  totalDuration: 0,
  lastDuration: 0,
  longestDuration: 0,
  username: undefined,
};

export const UserContext = createContext<UserContextType | undefined>(
  undefined
);

export function UserProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const supabase = createBrowserClient();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_0, session) => {
      setSession(session);
    });

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user.id;
  const isAuthenticated = !!userId;

  const queryKey = useMemo(() => ["userInfo", userId], [userId]);

  const {
    data: remoteUser,
    isLoading,
    error,
  } = useQuery({
    queryKey,
    enabled: isAuthenticated,
    queryFn: fetchUserInfo,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });

  const [localCopy, setLocalCopy] = useLocalStorage<UserInfo>(
    "touchgrass-local-copy",
    EMPTY_USER_INFO
  );

  const isCreated = !!remoteUser;

  const user = !isLoading && !error ? remoteUser || localCopy : null;

  const update = useCallback(
    (userInfoUpdates: Partial<UserInfo>) => {
      // Optimistically update React Query cache
      queryClient.setQueryData<UserInfo>(queryKey, (oldData) => {
        if (!oldData) {
          return {
            ...EMPTY_USER_INFO,
            ...userInfoUpdates,
          };
        }
        return {
          ...oldData,
          ...userInfoUpdates,
        };
      });

      setLocalCopy((localCopy) => ({
        ...localCopy,
        ...userInfoUpdates,
      }));
    },
    [queryClient, queryKey, setLocalCopy]
  );

  const value = useMemo(
    () => ({ user, isAuthenticated, isCreated, isLoading, error, update }),
    [user, isAuthenticated, isCreated, isLoading, error, update]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
