import { useState } from "preact/hooks";
import { supabase } from "@/lib/supabase.ts";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: Event) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
    } else {
      // Login success - Supabase will handle the session in localStorage
      // For Fresh SSR, we might need to set a cookie.
      // For now, we'll redirect to home.
      window.location.href = "/";
    }
  }

  return (
    <div class="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-100">
      <div class="text-center mb-8">
        <div class="bg-[#ff7700] text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <span class="material-icons text-3xl">login</span>
        </div>
        <h1 class="text-2xl font-bold text-gray-800">Welcome Back</h1>
        <p class="text-gray-500">Sign in to manage your territories</p>
      </div>

      <form onSubmit={handleLogin} class="space-y-4">
        {error && (
          <div class="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
            {error}
          </div>
        )}
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
          <input 
            type="email" 
            required
            value={email}
            onInput={(e) => setEmail(e.currentTarget.value)}
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#ff7700] outline-none"
            placeholder="you@example.com"
            disabled={loading}
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input 
            type="password" 
            required
            value={password}
            onInput={(e) => setPassword(e.currentTarget.value)}
            class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#ff7700] outline-none"
            placeholder="••••••••"
            disabled={loading}
          />
        </div>
        <button 
          type="submit"
          class="w-full bg-[#ff7700] text-white font-bold py-3 rounded-lg hover:bg-[#e66a00] transition-colors disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div class="mt-6 text-center text-sm text-gray-500">
        Don't have an account? <a href="#" class="text-[#ff7700] font-semibold">Contact Admin</a>
      </div>
    </div>
  );
}
