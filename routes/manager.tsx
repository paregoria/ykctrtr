import Layout from "@/components/Layout.tsx";
import UserManager from "@/islands/UserManager.tsx";

export default function ManagerPage() {
  return (
    <Layout title="Manager - ykctrtr">
      <div class="space-y-6">
        <div class="flex justify-between items-center">
          <h1 class="text-3xl font-bold text-gray-800">Administrator Panel</h1>
          <a href="/" class="text-gray-500 hover:text-gray-700 flex items-center gap-1">
            <span class="material-icons">arrow_back</span>
            Back to Menu
          </a>
        </div>
        
        <UserManager />
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h3 class="font-bold text-gray-700 mb-2 flex items-center gap-2">
              <span class="material-icons text-blue-500">security</span>
              Permission Management
            </h3>
            <p class="text-sm text-gray-500">
              User permissions are stored as JSON metadata. You can grant access to specific modules like 'trtr', 'board', or 'statistics' individually.
            </p>
          </div>
          <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h3 class="font-bold text-gray-700 mb-2 flex items-center gap-2">
              <span class="material-icons text-orange-500">settings</span>
              System Logs
            </h3>
            <p class="text-sm text-gray-500 mb-4">
              View system-wide activity logs and audit trails.
            </p>
            <button class="text-sm border border-gray-200 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              View Access Logs
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
