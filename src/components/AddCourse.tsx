"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";

export default function AddCourse() {
  const sb = supabaseBrowser();
  const [title, setTitle] = useState("");
  const [description, setDesc] = useState("");
  const [busy, setBusy] = useState(false);

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { alert("Sign in"); setBusy(false); return; }
    const { error } = await sb.from("courses").insert({
      title, description, teacher_id: user.id
    });
    setBusy(false);
    if (error) alert(error.message);
    else { setTitle(""); setDesc(""); location.reload(); }
  }

  return (
    <form onSubmit={createCourse} className="card p-4 grid gap-2">
      <h3 className="font-semibold">Create Course (Teacher/Admin)</h3>
      <input className="border rounded-xl px-3 py-2" placeholder="Title"
             value={title} onChange={(e)=>setTitle(e.target.value)} required />
      <textarea className="border rounded-xl px-3 py-2" placeholder="Description"
                value={description} onChange={(e)=>setDesc(e.target.value)} />
      <button className="btn btn-primary" disabled={busy}>Create</button>
    </form>
  );
}
