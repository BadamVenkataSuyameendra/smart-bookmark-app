"use client";

import { supabase } from "@/lib/supabaseClient";

export default function Home() {
  const loginWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-2">Smart Bookmark App</h1>
        <p className="text-gray-600 mb-6 text-sm">
          Login with Google and manage your bookmarks. Your bookmarks are private
          and update in real-time.
        </p>

        <button
          onClick={loginWithGoogle}
          className="w-full bg-black text-white py-2 rounded-xl hover:opacity-90"
        >
          Continue with Google
        </button>
      </div>
    </main>
  );
}
