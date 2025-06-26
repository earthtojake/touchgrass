"use client";

import { createBrowserClient as createBrowserClientSSR } from "@supabase/ssr";

import { Database } from "@/types/database.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const createBrowserClient = () => {
  return createBrowserClientSSR<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true, // SDK stores refresh token locally
      autoRefreshToken: true,
    },
  });
};
