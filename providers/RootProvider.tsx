"use client";

import { UserProvider } from "./UserProvider";

export function RootProvider({ children }: { children: React.ReactNode }) {
  return <UserProvider>{children}</UserProvider>;
}
