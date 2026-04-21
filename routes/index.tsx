import Layout from "@/components/Layout.tsx";

export default function Home() {
  const menuItems = [
    {
      label: "TERRITORY APP",
      icon: "map",
      href: "/trtr",
      color: "bg-blue-500",
      description: "Manage and track territories."
    },
    {
      label: "BOARD",
      icon: "dashboard",
      href: "/board",
      color: "bg-green-500",
      description: "Shared message board."
    },
    {
      label: "STATISTICS",
      icon: "bar_chart",
      href: "/statistics",
      color: "bg-purple-500",
      description: "View application statistics."
    },
    {
      label: "MANAGER",
      icon: "settings",
      href: "/manager",
      color: "bg-gray-600",
      description: "Administrative settings."
    }
  ];

  return (
    <Layout title="Home - ykctrtr">
      <div class="space-y-6">
        <h1 class="text-3xl font-bold text-gray-800">Main Menu</h1>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          {menuItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              class="flex items-start p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-200 group"
            >
              <div class={`${item.color} text-white p-3 rounded-lg mr-4`}>
                <span class="material-icons text-2xl">{item.icon}</span>
              </div>
              <div>
                <h2 class="text-lg font-semibold text-gray-900 group-hover:text-[#ff7700]">
                  {item.label}
                </h2>
                <p class="text-sm text-gray-500">{item.description}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </Layout>
  );
}
