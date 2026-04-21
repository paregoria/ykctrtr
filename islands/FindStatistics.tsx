import { useState, useEffect } from "preact/hooks";
import { supabase } from "@/lib/supabase.ts";

interface StatItem {
  result_label: string;
  count: number;
}

export default function FindStatistics() {
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchStats();
  }, [startDate, endDate]);

  async function fetchStats() {
    setLoading(true);
    const { data, error } = await supabase.rpc("get_service_stats", {
      start_date: startDate,
      end_date: endDate,
    });

    if (error) {
      console.error("Error fetching stats:", error);
    } else {
      setStats(data || []);
    }
    setLoading(false);
  }

  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-6 border-b border-gray-100 bg-gray-50 flex flex-wrap gap-4 items-center justify-between">
        <h2 class="text-xl font-bold text-gray-800">Service Statistics</h2>
        <div class="flex gap-2">
          <input 
            type="date" 
            value={startDate} 
            onInput={(e) => setStartDate(e.currentTarget.value)}
            class="border rounded-lg px-3 py-1 text-sm outline-none focus:ring-2 focus:ring-[#ff7700]"
          />
          <span class="text-gray-400 self-center">to</span>
          <input 
            type="date" 
            value={endDate} 
            onInput={(e) => setEndDate(e.currentTarget.value)}
            class="border rounded-lg px-3 py-1 text-sm outline-none focus:ring-2 focus:ring-[#ff7700]"
          />
        </div>
      </div>

      <div class="p-6">
        {loading ? (
          <div class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ff7700]"></div>
          </div>
        ) : stats.length === 0 ? (
          <div class="text-center py-12 text-gray-400">
            No records found for the selected period.
          </div>
        ) : (
          <div class="space-y-4">
            {stats.map((item) => {
              const maxCount = Math.max(...stats.map(s => Number(s.count)));
              const percentage = (Number(item.count) / maxCount) * 100;
              
              return (
                <div key={item.result_label} class="group">
                  <div class="flex justify-between mb-1 text-sm font-medium">
                    <span class="text-gray-700">{item.result_label || "No Result"}</span>
                    <span class="text-[#ff7700] font-bold">{item.count}</span>
                  </div>
                  <div class="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <div 
                      class="bg-[#ff7700] h-2.5 rounded-full transition-all duration-500 ease-out" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
