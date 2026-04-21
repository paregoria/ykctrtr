import Layout from "@/components/Layout.tsx";
import FindStatistics from "@/islands/FindStatistics.tsx";

export default function StatisticsPage() {
  return (
    <Layout title="Statistics - ykctrtr">
      <div class="space-y-6">
        <div class="flex justify-between items-center">
          <h1 class="text-3xl font-bold text-gray-800">Statistics</h1>
          <a href="/" class="text-gray-500 hover:text-gray-700 flex items-center gap-1">
            <span class="material-icons">arrow_back</span>
            Back to Menu
          </a>
        </div>
        
        <FindStatistics />
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h3 class="font-bold text-gray-700 mb-2">About these stats</h3>
            <p class="text-sm text-gray-500">
              These statistics are aggregated from individual service records. They help track the progress of the work over time.
            </p>
          </div>
          <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h3 class="font-bold text-gray-700 mb-2">Export Data</h3>
            <button class="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors">
              Download CSV Report
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
