import { ComponentChildren } from "preact";
import { Head } from "$fresh/runtime.ts";

interface LayoutProps {
  children: ComponentChildren;
  title?: string;
}

export default function Layout({ children, title = "ykctrtr" }: LayoutProps) {
  return (
    <>
      <Head>
        <title>{title}</title>
        <link rel="stylesheet" href="/styles.css" />
      </Head>
      <div class="min-h-screen bg-gray-100 flex flex-col font-sans">
        <header class="bg-[#ff7700] text-white shadow-md p-4 flex justify-between items-center">
          <div class="flex items-center gap-2 text-xl font-bold">
            <span class="material-icons">map</span>
            <span>ykctrtr</span>
          </div>
          <nav class="flex gap-4">
            <a href="/" class="hover:underline">Home</a>
            <a href="/trtr" class="hover:underline">Territories</a>
            <a href="/board" class="hover:underline">Board</a>
          </nav>
        </header>
        <main class="flex-grow flex justify-center p-4">
          <div class="max-w-4xl w-full">
            {children}
          </div>
        </main>
        <footer class="bg-gray-800 text-gray-400 p-4 text-center text-sm">
          &copy; {new Date().getFullYear()} ykctrtr Refactor
        </footer>
      </div>
    </>
  );
}
