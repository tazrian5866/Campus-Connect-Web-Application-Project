"use client";
import { supabaseBrowser } from "@/lib/supabase";

export default function MarkAllRead() {
  const sb = supabaseBrowser();
  async function mark() {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return alert("Sign in first");
    await sb.from("notifications")
      .update({ read_at: new Date().toISOString() })
      .is("read_at", null)
      .eq("user_id", user.id);
    location.reload();
  }
  return <button onClick={mark} className="btn btn-secondary">Mark all read</button>;
}
