"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { Archive, RotateCcw, Trash2 } from "lucide-react";

export default function CourseAdminActions({ id, status, title }:{ id:string; status:"active"|"archived"; title:string }) {
  const sb = supabaseBrowser();
  const [loading, setLoading] = useState(false);

  async function setStatus(next:"active"|"archived") {
    setLoading(true);
    try {
      const { error } = await sb.from("courses").update({ status: next }).eq("id", id);
      if (error) throw error;

      alert(`Course ${next === "active" ? "activated" : "archived"} successfully!`);
      location.reload();
    } catch (error) {
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    setLoading(false);
  }

  async function remove() {
    const confirmMessage = `⚠️ DELETE COURSE: "${title}"\n\nThis will permanently delete:\n• All course posts and comments\n• All assignments and submissions\n• All student enrollments\n• All course data\n\nThis action CANNOT be undone!\n\nType "DELETE" to confirm:`;

    const userInput = prompt(confirmMessage);
    if (userInput !== "DELETE") {
      if (userInput !== null) {
        alert("Deletion cancelled. You must type 'DELETE' exactly to confirm.");
      }
      return;
    }

    setLoading(true);
    try {
      // Soft delete - mark course as deleted instead of actually deleting
      const { error } = await sb
        .from("courses")
        .update({
          deleted: true,
          deleted_at: new Date().toISOString()
        })
        .eq("id", id);

      if (error) throw error;

      alert("Course deleted successfully!");
      location.reload();
    } catch (error) {
      alert(`Error deleting course: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    setLoading(false);
  }

  return (
    <div className="flex gap-2">
      {status === "active" ? (
        <button
          onClick={() => setStatus("archived")}
          disabled={loading}
          className="btn btn-secondary flex items-center gap-1"
          title="Archive course"
        >
          <Archive size={16} />
          Archive
        </button>
      ) : (
        <button
          onClick={() => setStatus("active")}
          disabled={loading}
          className="btn btn-primary flex items-center gap-1"
          title="Activate course"
        >
          <RotateCcw size={16} />
          Activate
        </button>
      )}
      <button
        onClick={remove}
        disabled={loading}
        className="btn btn-danger flex items-center gap-1"
        title="Delete course permanently"
      >
        <Trash2 size={16} />
        Delete
      </button>
    </div>
  );
}
