import Layout from "@/components/Layout.tsx";

export default function LoginPage() {
  return (
    <Layout title="Login - ykctrtr">
      <div class="flex justify-center items-center py-12">
        <div class="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-100">
          <div class="text-center mb-8">
            <div class="bg-[#ff7700] text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="material-icons text-3xl">login</span>
            </div>
            <h1 class="text-2xl font-bold text-gray-800">Welcome Back</h1>
            <p class="text-gray-500">Sign in to manage your territories</p>
          </div>

          <form class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input 
                type="email" 
                class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#ff7700] outline-none"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input 
                type="password" 
                class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#ff7700] outline-none"
                placeholder="••••••••"
              />
            </div>
            <button 
              type="button"
              class="w-full bg-[#ff7700] text-white font-bold py-3 rounded-lg hover:bg-[#e66a00] transition-colors"
              onClick={() => alert("Supabase Auth integration required in Deno Deploy environment variables.")}
            >
              Sign In
            </button>
          </form>

          <div class="mt-6 text-center text-sm text-gray-500">
            Don't have an account? <a href="#" class="text-[#ff7700] font-semibold">Contact Admin</a>
          </div>
        </div>
      </div>
    </Layout>
  );
}
