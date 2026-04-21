import { MiddlewareHandlerContext } from "$fresh/server.ts";
import { supabase } from "@/lib/supabase.ts";

export async function handler(
  req: Request,
  ctx: MiddlewareHandlerContext,
) {
  // Simple session check for now
  // In a real app, we'd use Supabase Auth helpers for Fresh
  const url = new URL(req.url);
  
  // Skip auth for static files and auth-related routes
  if (
    url.pathname.startsWith("/_fresh") ||
    url.pathname.startsWith("/static") ||
    url.pathname === "/login" ||
    url.pathname === "/api/auth"
  ) {
    return await ctx.next();
  }

  // Redirect to login if not authenticated (dummy check for demonstration)
  // Real implementation would verify JWT from cookie
  /*
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response("", {
        status: 307,
        headers: { Location: "/login" },
    });
  }
  */

  return await ctx.next();
}
