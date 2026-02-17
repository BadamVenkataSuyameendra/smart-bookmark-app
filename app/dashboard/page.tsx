"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Bookmark = {
  id: string;
  user_id: string;
  title: string;
  url: string;
  created_at: string;
};

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        window.location.href = "/";
        return;
      }

      setUser(data.user);
      setLoading(false);
    };

    loadUser();
  }, []);

  const fetchBookmarks = async (uid: string) => {
    const { data, error } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (error) {
      console.log(error.message);
      return;
    }

    setBookmarks(data || []);
  };

  useEffect(() => {
    if (user?.id) fetchBookmarks(user.id);
  }, [user]);

  useEffect(() => {
  if (!user?.id) return;

  let interval: any = null;

  const channel = supabase
    .channel(`realtime-bookmarks-${user.id}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "bookmarks",
        filter: `user_id=eq.${user.id}`,
      },
      () => {
        fetchBookmarks(user.id);
      }
    )
    .subscribe((status) => {
      console.log("Realtime status:", status);

      // If realtime fails, fallback to polling
      if (status === "CLOSED" || status === "TIMED_OUT" || status === "CHANNEL_ERROR") {
        if (!interval) {
          interval = setInterval(() => {
            fetchBookmarks(user.id);
          }, 2000);
        }
      }
    });

  return () => {
    supabase.removeChannel(channel);
    if (interval) clearInterval(interval);
  };
}, [user]);


  const addBookmark = async () => {
    if (!title.trim() || !url.trim()) {
      alert("Please enter both Title and URL");
      return;
    }

    const { error } = await supabase.from("bookmarks").insert([
      {
        user_id: user.id,
        title: title.trim(),
        url: url.trim(),
      },
    ]);

    if (error) {
      alert(error.message);
      return;
    }

    setTitle("");
    setUrl("");
  };

  const deleteBookmark = async (id: string) => {
    const { error } = await supabase.from("bookmarks").delete().eq("id", id);
    if (error) alert(error.message);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-xl font-bold">Your Bookmarks</h1>
            <p className="text-sm text-gray-600">{user.email}</p>
          </div>

          <button
            onClick={logout}
            className="bg-gray-200 px-4 py-2 rounded-xl text-sm hover:bg-gray-300"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-3 mb-8">
          <input
            className="border rounded-xl p-3"
            placeholder="Bookmark Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <input
            className="border rounded-xl p-3"
            placeholder="Bookmark URL (example: https://google.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />

          <button
            onClick={addBookmark}
            className="bg-black text-white py-3 rounded-xl hover:opacity-90"
          >
            Add Bookmark
          </button>
        </div>

        <div className="space-y-3">
          {bookmarks.length === 0 ? (
            <p className="text-gray-500 text-sm">No bookmarks yet.</p>
          ) : (
            bookmarks.map((b) => (
              <div
                key={b.id}
                className="border rounded-xl p-4 flex justify-between items-center gap-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold truncate">{b.title}</p>

                  <a
                    href={b.url}
                    target="_blank"
                    className="text-blue-600 text-sm underline break-all"
                  >
                    {b.url}
                  </a>

                  <p className="text-xs text-gray-500 mt-1">
                    Added: {new Date(b.created_at).toLocaleString()}
                  </p>
                </div>

                <button
                  onClick={() => deleteBookmark(b.id)}
                  className="text-red-600 text-sm hover:underline"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
