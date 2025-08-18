"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { uploadToBucket } from "@/lib/upload";

export default function SubmitAssignment({
  assignmentId, courseId
}:{ assignmentId: string; courseId: string }) {
  const sb = supabaseBrowser();
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy,setBusy] = useState(false);
  const [msg,setMsg] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");

    try {
      const { data: { user } } = await sb.auth.getUser();
      if (!user) {
        setMsg("Sign in first");
        setBusy(false);
        return;
      }

      let file_url: string | null = null;

      // Upload file if provided
      if (file) {
        setMsg("Uploading file...");
        console.log("Starting file upload for:", file.name);

        try {
          file_url = await uploadToBucket(sb, user.id, courseId, file);
          console.log("File uploaded successfully:", file_url);
          setMsg("File uploaded, saving submission...");
        } catch (uploadError) {
          console.error("File upload failed:", uploadError);
          throw new Error(`File upload failed: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}`);
        }
      }

      // Check if submission already exists
      const { data: existingSubmission } = await sb
        .from("submissions")
        .select("id")
        .eq("assignment_id", assignmentId)
        .eq("student_id", user.id)
        .single();

      let error;
      if (existingSubmission) {
        // Update existing submission
        const result = await sb
          .from("submissions")
          .update({
            content: content.trim(),
            file_url,
            submitted_at: new Date().toISOString()
          })
          .eq("assignment_id", assignmentId)
          .eq("student_id", user.id);
        error = result.error;
      } else {
        // Insert new submission
        const result = await sb
          .from("submissions")
          .insert({
            assignment_id: assignmentId,
            student_id: user.id,
            content: content.trim(),
            file_url,
            submitted_at: new Date().toISOString()
          });
        error = result.error;
      }

      if (error) {
        console.error("Submission save error:", error);
        throw new Error(`Failed to save submission: ${error.message}`);
      }

      setMsg("Submitted successfully ✓");
      setContent("");
      setFile(null);

      // Reset file input
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

    } catch (err: unknown) {
      console.error("Submission error:", err);
      setMsg(err instanceof Error ? err.message : "An error occurred");
    }

    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-2">
      <textarea className="border rounded-xl px-3 py-2" placeholder="Notes / URL"
                value={content} onChange={(e)=>setContent(e.target.value)} />
      <input type="file" onChange={(e)=>setFile(e.target.files?.[0] ?? null)} />
      <button className="btn btn-primary" disabled={busy}>Submit</button>
      {msg && <p className="text-sm">{msg}</p>}
    </form>
  );
}
