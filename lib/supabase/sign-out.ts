import { createBrowserClient } from "./client";

export const signOut = async () => {
  const supabase = createBrowserClient();
  await supabase.auth.signOut();
};
