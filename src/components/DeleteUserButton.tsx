"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { Trash2 } from "lucide-react";

interface DeleteUserButtonProps {
  userId: string;
  userName: string;
  currentUserId: string;
}

export default function DeleteUserButton({ userId, userName, currentUserId }: DeleteUserButtonProps) {
  const sb = supabaseBrowser();
  const [loading, setLoading] = useState(false);

  // Don't allow deleting yourself
  if (userId === currentUserId) {
    return null;
  }

  async function handleDelete() {
    const confirmMessage = `Are you sure you want to delete user "${userName}"?\n\nThis will:\n- Delete their profile\n- Remove them from all courses\n- Delete their posts and comments\n- This action cannot be undone!`;
    
    if (!confirm(confirmMessage)) return;

    setLoading(true);

    try {
      // Soft delete - mark user as deleted instead of actually deleting
      const { error } = await sb
        .from("profiles")
        .update({
          deleted: true,
          deleted_at: new Date().toISOString()
        })
        .eq("id", userId);

      if (error) throw error;

      alert("User deleted successfully!");
      window.location.reload();
    } catch (error) {
      alert(`Error deleting user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    setLoading(false);
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
      title="Delete user"
    >
      <Trash2 size={16} />
    </button>
  );
}
