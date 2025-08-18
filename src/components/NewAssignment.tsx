"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { uploadToBucket } from "@/lib/upload";
import { notifyCourseMembers } from "./NotificationSystem";

export default function NewAssignment({ courseId }:{ courseId: string }) {
  const sb = supabaseBrowser();
  const [title,setTitle] = useState("");
  const [description,setDesc] = useState("");
  const [due,setDue] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const { data: { user } } = await sb.auth.getUser();
      if (!user) {
        setMessage("Please sign in first");
        setBusy(false);
        return;
      }

      let attachment_url: string | null = null;

      // Upload attachment if provided
      if (attachment) {
        attachment_url = await uploadToBucket(sb, user.id, courseId, attachment);
      }

      const { error, data } = await sb.from("assignments").insert({
        course_id: courseId,
        title,
        description,
        due_at: due || null,
        attachment_url
      }).select().single();

      if (error) throw error;

      // Send notifications to course members
      if (data) {
        await notifyCourseMembers(
          sb,
          courseId,
          "New Assignment",
          `New assignment: "${title}"${due ? ` - Due: ${new Date(due).toLocaleDateString()}` : ""}`,
          "assignment",
          user.id,
          data.id
        );
      }

      setTitle("");
      setDesc("");
      setDue("");
      setAttachment(null);
      setMessage("Assignment created successfully! ✓");

      setTimeout(() => {
        location.reload();
      }, 1500);

    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : "An error occurred");
    }

    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="card p-4 grid gap-2">
      <h3 className="font-semibold">New Assignment</h3>
      <input className="border rounded-xl px-3 py-2" placeholder="Title"
             value={title} onChange={(e)=>setTitle(e.target.value)} required/>
      <textarea className="border rounded-xl px-3 py-2" placeholder="Description"
                value={description} onChange={(e)=>setDesc(e.target.value)} />
      <input type="datetime-local" className="border rounded-xl px-3 py-2"
             value={due} onChange={(e)=>setDue(e.target.value)} />

      {/* File attachment */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Attachment (optional)
        </label>
        <input
          type="file"
          className="border rounded-xl px-3 py-2 w-full"
          onChange={(e) => setAttachment(e.target.files?.[0] || null)}
          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
        />
        {attachment && (
          <p className="text-sm text-gray-600 mt-1">
            Selected: {attachment.name} ({(attachment.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>

      <button className="btn btn-primary" disabled={busy}>
        {busy ? "Creating..." : "Create Assignment"}
      </button>

      {message && (
        <p className={`text-sm ${message.includes("✓") ? "text-green-600" : "text-red-600"}`}>
          {message}
        </p>
      )}
    </form>
  );
}
