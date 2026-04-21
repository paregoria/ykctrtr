import { useState, useEffect } from "preact/hooks";
import { supabase } from "@/lib/supabase.ts";

interface Territory {
  id: string;
  fileno: string;
  name: string;
  last_visit?: string;
}

export default function TerritoryManager() {
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTerritories();

    // Subscribe to realtime updates
    const channel = supabase
      .channel("territories_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "territories" },
        (payload) => {
          console.log("Realtime change received!", payload);
          fetchTerritories(); // Refresh list on change
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchTerritories() {
    const { data, error } = await supabase
      .from("territories")
      .select("*")
      .order("fileno", { ascending: true });

    if (error) {
      console.error("Error fetching territories:", error);
    } else {
      setTerritories(data || []);
    }
    setLoading(false);
  }

  return (
    <div class="bg-white rounded-lg shadow min-h-[400px]">
      <div class="p-4 border-b flex justify-between items-center">
        <h2 class="text-xl font-bold">Territories</h2>
        <button 
          class="bg-[#ff7700] text-white px-4 py-2 rounded-lg hover:bg-[#e66a00]"
          onClick={() => alert("New Territory creation not yet implemented")}
        >
          Add New
        </button>
      </div>

      {loading ? (
        <div class="p-8 text-center text-gray-500">Loading territories...</div>
      ) : (
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-gray-50 text-gray-600 uppercase text-xs">
                <th class="px-6 py-3">File No</th>
                <th class="px-6 py-3">Name</th>
                <th class="px-6 py-3">Last Visit</th>
                <th class="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              {territories.length === 0 ? (
                <tr>
                  <td colspan={4} class="px-6 py-10 text-center text-gray-400">
                    No territories found. Use the migration script to import data!
                  </td>
                </tr>
              ) : (
                territories.map((t) => (
                  <tr key={t.id} class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 font-semibold">{t.fileno}</td>
                    <td class="px-6 py-4">{t.name}</td>
                    <td class="px-6 py-4 text-sm text-gray-500">
                      {t.last_visit || "N/A"}
                    </td>
                    <td class="px-6 py-4 text-right">
                      <button class="text-blue-500 hover:underline mr-3">Edit</button>
                      <button class="text-red-500 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
