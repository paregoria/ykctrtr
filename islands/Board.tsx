import { useState, useEffect } from "preact/hooks";
import { supabase } from "@/lib/supabase.ts";

interface Message {
  id: string;
  content: string;
  created_at: string;
  profile_id?: string;
}

export default function Board() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchMessages();

    const channel = supabase
      .channel("board_messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "board_messages" },
        (payload) => {
          setMessages((prev) => [payload.new as Message, ...prev]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchMessages() {
    const { data, error } = await supabase
      .from("board_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) console.error(error);
    else setMessages(data || []);
  }

  async function sendMessage(e: Event) {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    const { error } = await supabase
      .from("board_messages")
      .insert([{ content: newMessage.trim() }]);

    if (error) {
      alert("Failed to send message: " + error.message);
    } else {
      setNewMessage("");
    }
    setSending(false);
  }

  return (
    <div class="bg-white rounded-lg shadow flex flex-col h-[600px]">
      <div class="p-4 border-b">
        <h2 class="text-xl font-bold">Board Announcements</h2>
      </div>

      <div class="flex-grow overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} class="bg-blue-50 p-3 rounded-lg border border-blue-100">
            <p class="text-gray-800">{msg.content}</p>
            <p class="text-[10px] text-gray-400 mt-1">
              {new Date(msg.created_at).toLocaleString()}
            </p>
          </div>
        ))}
        {messages.length === 0 && (
          <div class="text-center text-gray-400 py-10">No messages yet.</div>
        )}
      </div>

      <form onSubmit={sendMessage} class="p-4 border-t flex gap-2">
        <input
          type="text"
          value={newMessage}
          onInput={(e) => setNewMessage(e.currentTarget.value)}
          placeholder="Type an announcement..."
          class="flex-grow border rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#ff7700] outline-none"
          disabled={sending}
        />
        <button
          type="submit"
          class="bg-[#ff7700] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#e66a00] transition-colors disabled:opacity-50"
          disabled={sending}
        >
          Post
        </button>
      </form>
    </div>
  );
}
