import Layout from "@/components/Layout.tsx";
import TerritoryManager from "@/islands/TerritoryManager.tsx";

export default function TerritoryPage() {
  return (
    <Layout title="Territories - ykctrtr">
      <div class="space-y-6">
        <div class="flex justify-between items-center">
          <h1 class="text-3xl font-bold text-gray-800">Territory Management</h1>
          <a href="/" class="text-gray-500 hover:text-gray-700 flex items-center gap-1">
            <span class="material-icons">arrow_back</span>
            Back to Menu
          </a>
        </div>
        
        <TerritoryManager />
        
        <div class="bg-blue-50 border-l-4 border-blue-400 p-4 rounded r-lg">
          <div class="flex">
            <div class="flex-shrink-0">
              <span class="material-icons text-blue-400">info</span>
            </div>
            <div class="ml-3">
              <p class="text-sm text-blue-700">
                This page uses **Supabase Realtime**. Any changes made by other users will be reflected here instantly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
