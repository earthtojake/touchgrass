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

import { createBrowserClient } from "@/lib/supabase/client";
import { fetchUserInfo } from "@/lib/supabase/fetch-user-info";
import { UserInfo } from "@/types/user.types";

interface UserContextType {
  user?: UserInfo | null;
  session: Session | null;
  isAuthenticated: boolean;
  isCreated: boolean;
  isLoading: boolean;
  error?: Error | null;
  update: (userInfoUpdates: Partial<UserInfo>) => void;
}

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
    data: user,
    isLoading,
    error,
  } = useQuery({
    queryKey,
    enabled: isAuthenticated,
    queryFn: fetchUserInfo,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });

  const isCreated = !!user;

  const update = useCallback(
    (userInfoUpdates: Partial<UserInfo>) => {
      // Optimistically update React Query cache
      queryClient.setQueryData<UserInfo>(queryKey, (oldData) => {
        if (!oldData) {
          return oldData;
        }
        return {
          ...oldData,
          ...userInfoUpdates,
        };
      });
    },
    [queryClient, queryKey]
  );

  const value = useMemo(
    () => ({
      user,
      session,
      isAuthenticated,
      isCreated,
      isLoading,
      error,
      update,
    }),
    [user, session, isAuthenticated, isCreated, isLoading, error, update]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
