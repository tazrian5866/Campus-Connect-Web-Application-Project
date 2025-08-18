"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";

export default function RoleSelect({ userId, role }:{
  userId: string; role: "admin"|"teacher"|"student";
}) {
  const sb = supabaseBrowser();
  const [val, setVal] = useState(role);
  async function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as "admin"|"teacher"|"student";
    setVal(next);
    const { error } = await sb.from("profiles").update({ role: next }).eq("id", userId);
    if (error) { alert(error.message); setVal(role); }
  }
  return (
    <select value={val} onChange={onChange} className="border rounded-xl px-2 py-1">
      <option value="admin">admin</option>
      <option value="teacher">teacher</option>
      <option value="student">student</option>
    </select>
  );
}
