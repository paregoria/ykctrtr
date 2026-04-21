import Layout from "@/components/Layout.tsx";
import Login from "@/islands/Login.tsx";

export default function LoginPage() {
  return (
    <Layout title="Login - ykctrtr">
      <div class="flex justify-center items-center py-12">
        <Login />
      </div>
    </Layout>
  );
}
