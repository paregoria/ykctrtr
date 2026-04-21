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

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this territory?")) return;

    const { error } = await supabase
      .from("territories")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Error deleting territory: " + error.message);
    } else {
      setTerritories(prev => prev.filter(t => t.id !== id));
    }
  }

  async function handleEdit(territory: Territory) {
    const newName = prompt("Enter new name for territory:", territory.name);
    if (!newName || newName === territory.name) return;

    const { error } = await supabase
      .from("territories")
      .update({ name: newName })
      .eq("id", territory.id);

    if (error) {
      alert("Error updating territory: " + error.message);
    } else {
      setTerritories(prev => prev.map(t => t.id === territory.id ? { ...t, name: newName } : t));
    }
  }

  return (
    <div class="bg-white rounded-lg shadow min-h-[400px]">
      <div class="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-lg">
        <h2 class="text-xl font-bold text-gray-800">Territories</h2>
        <button 
          class="bg-[#ff7700] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#e66a00] transition-colors shadow-sm"
          onClick={() => {
            const fileno = prompt("Enter File No:");
            const name = prompt("Enter Territory Name:");
            if (fileno && name) {
              supabase.from("territories").insert([{ fileno, name }]).then(({ error }) => {
                if (error) alert(error.message);
                else fetchTerritories();
              });
            }
          }}
        >
          Add New
        </button>
      </div>

      {loading ? (
        <div class="flex justify-center py-20">
          <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#ff7700]"></div>
        </div>
      ) : (
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-gray-50 text-gray-400 uppercase text-[10px] tracking-wider font-bold">
                <th class="px-6 py-3">File No</th>
                <th class="px-6 py-3">Name</th>
                <th class="px-6 py-3">Last Visit</th>
                <th class="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              {territories.length === 0 ? (
                <tr>
                  <td colspan={4} class="px-6 py-20 text-center text-gray-400">
                    <span class="material-icons text-4xl mb-2 block">folder_open</span>
                    No territories found. Start by adding one!
                  </td>
                </tr>
              ) : (
                territories.map((t) => (
                  <tr key={t.id} class="hover:bg-orange-50/30 transition-colors group">
                    <td class="px-6 py-4">
                        <span class="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-mono font-bold">
                            {t.fileno}
                        </span>
                    </td>
                    <td class="px-6 py-4 font-semibold text-gray-900">{t.name}</td>
                    <td class="px-6 py-4 text-sm text-gray-500">
                      {t.last_visit || "Not visited yet"}
                    </td>
                    <td class="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleEdit(t)}
                        class="text-blue-500 hover:text-blue-700 text-sm font-bold mr-4"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(t.id)}
                        class="text-gray-300 hover:text-red-500 transition-colors shadow-none"
                      >
                        <span class="material-icons text-lg">delete</span>
                      </button>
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
