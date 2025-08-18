"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";

type Row = {
  id: string;
  student_id: string;
  content: string | null;
  file_url: string | null;
  grade: number | null;
  submitted_at: string;
  student_name?: string | null;
};

export default function SubmissionsList({ assignmentId }:{ assignmentId: string }) {
  const sb = supabaseBrowser();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { data, error } = await sb
        .from("submissions")
        .select("id,student_id,content,file_url,grade,submitted_at")
        .eq("assignment_id", assignmentId)
        .order("submitted_at", { ascending: false });
      if (!error && data) {
        // fetch names
        const ids = Array.from(new Set(data.map(d => d.student_id)));
        const { data: profs } = await sb.from("profiles").select("id,full_name").in("id", ids);
        const nameMap = new Map((profs ?? []).map(p => [p.id, p.full_name]));
        setRows(data.map(r => ({ ...r, student_name: nameMap.get(r.student_id) ?? r.student_id.slice(0,6) })));
      }
    })();
  }, [assignmentId, sb]);

  async function saveGrade(id: string, grade: number) {
    setBusy(true);
    const { error } = await sb.from("submissions").update({ grade }).eq("id", id);
    setBusy(false);
    if (error) alert(error.message);
    else {
      setRows(prev => prev.map(r => (r.id === id ? { ...r, grade } : r)));
    }
  }

  return (
    <div className="mt-3">
      {rows.length === 0 && <p className="text-sm text-gray-600">No submissions yet.</p>}
      <ul className="space-y-3">
        {rows.map(r => (
          <li key={r.id} className="border rounded-xl p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{r.student_name}</div>
                <div className="text-xs text-gray-500">Submitted {new Date(r.submitted_at).toLocaleString()}</div>
                {r.content && <div className="text-sm mt-1">{r.content}</div>}
                {r.file_url && (
                  <a
                    className="link text-sm"
                    href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/uploads/${r.file_url}`}
                    target="_blank"
                  >
                    Download file
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number" step="0.01" min="0" max="100"
                  className="border rounded-xl px-2 py-1 w-24"
                  defaultValue={r.grade ?? ""}
                  onBlur={(e)=> {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) saveGrade(r.id, val);
                  }}
                  disabled={busy}
                />
                <span className="text-xs text-gray-500">/100</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
