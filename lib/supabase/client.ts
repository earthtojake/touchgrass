"use client";

import { createBrowserClient as createBrowserClientSSR } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const createBrowserClient = () => {
  return createBrowserClientSSR(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true, // SDK stores refresh token locally
      autoRefreshToken: true,
    },
  });
};
