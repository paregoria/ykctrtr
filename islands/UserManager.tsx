import { useState, useEffect } from "preact/hooks";
import { supabase } from "@/lib/supabase.ts";

interface Profile {
  id: string;
  login_id: string;
  name: string;
  auth: Record<string, any>;
  delete_flag: boolean;
}

export default function UserManager() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, []);

  async function fetchProfiles() {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching profiles:", error);
    } else {
      setProfiles(data || []);
    }
    setLoading(false);
  }

  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <h2 class="text-xl font-bold text-gray-800">User Management</h2>
        <button class="bg-[#ff7700] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#e66a00] transition-colors">
          Invite User
        </button>
      </div>

      <div class="overflow-x-auto">
        {loading ? (
          <div class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ff7700]"></div>
          </div>
        ) : (
          <table class="w-full text-left">
            <thead>
              <tr class="bg-gray-50 text-gray-600 uppercase text-xs">
                <th class="px-6 py-3">Name</th>
                <th class="px-6 py-3">Login ID</th>
                <th class="px-6 py-3">Permissions</th>
                <th class="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              {profiles.map((p) => (
                <tr key={p.id} class="hover:bg-gray-50 transition-colors">
                  <td class="px-6 py-4">
                    <div class="font-semibold text-gray-900">{p.name}</div>
                    {p.delete_flag && (
                      <span class="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded uppercase font-bold">
                        Deactivated
                      </span>
                    )}
                  </td>
                  <td class="px-6 py-4 text-gray-600">{p.login_id}</td>
                  <td class="px-6 py-4">
                    <div class="flex flex-wrap gap-1">
                      {Object.keys(p.auth || {}).map((key) => (
                        <span key={key} class="bg-blue-50 text-blue-600 text-[10px] px-2 py-0.5 rounded-full border border-blue-100">
                          {key}
                        </span>
                      ))}
                      {(!p.auth || Object.keys(p.auth).length === 0) && (
                        <span class="text-gray-400 text-xs italic">Default</span>
                      )}
                    </div>
                  </td>
                  <td class="px-6 py-4 text-right">
                    <button class="text-primary hover:underline text-sm font-bold mr-3">Edit</button>
                    <button class="text-gray-400 hover:text-red-500 transition-colors">
                      <span class="material-icons text-lg">block</span>
                    </button>
                  </td>
                </tr>
              ))}
              {profiles.length === 0 && (
                <tr>
                  <td colspan={4} class="px-6 py-12 text-center text-gray-400">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
