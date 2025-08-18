"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";

export default function UploadBox({ courseId }: { courseId: string }) {
  const sb = supabaseBrowser();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setMsg("File too large. Max 25 MB.");
      return;
    }
    setBusy(true);
    setMsg("");
    const { data: userData } = await sb.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) { setMsg("Please sign in."); setBusy(false); return; }

    const path = `${uid}/${courseId}/${Date.now()}-${file.name}`;
    const { error } = await sb.storage.from("uploads").upload(path, file, { upsert: false });
    setBusy(false);
    if (error) setMsg(error.message);
    else setMsg("Uploaded ✓");
  }

  return (
    <div className="card p-4">
      <label className="text-sm text-gray-700 block mb-2">Upload file (≤25 MB)</label>
      <input type="file" onChange={handleFile} disabled={busy} />
      {msg && <p className="text-sm mt-2">{msg}</p>}
    </div>
  );
}
