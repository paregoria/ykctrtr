import { createClient } from "@supabase/supabase-js";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY");

// Use a proxy or a dummy client if env vars are missing during build
export const supabase = (supabaseUrl && supabaseKey) 
  ? createClient(supabaseUrl, supabaseKey)
  : new Proxy({} as any, {
      get() {
        if (!supabaseUrl || !supabaseKey) {
          throw new Error("Supabase environment variables (SUPABASE_URL, SUPABASE_ANON_KEY) are missing. Please set them in your environment.");
        }
      }
    });

// Service Role client for server-side operations
export const getServiceClient = () => {
  const url = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceRoleKey) {
    throw new Error("Supabase service role credentials missing.");
  }
  return createClient(url, serviceRoleKey);
};
