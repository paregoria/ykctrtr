import Layout from "@/components/Layout.tsx";
import Board from "@/islands/Board.tsx";

export default function BoardPage() {
  return (
    <Layout title="Board - ykctrtr">
      <div class="space-y-6">
        <div class="flex justify-between items-center">
          <h1 class="text-3xl font-bold text-gray-800">Board</h1>
          <a href="/" class="text-gray-500 hover:text-gray-700 flex items-center gap-1">
            <span class="material-icons">arrow_back</span>
            Back to Menu
          </a>
        </div>
        
        <Board />
        
        <div class="bg-gray-50 border border-gray-200 p-4 rounded-lg text-sm text-gray-500 italic">
          Tip: Posts are shared instantly with all connected users via Supabase Realtime.
        </div>
      </div>
    </Layout>
  );
}
