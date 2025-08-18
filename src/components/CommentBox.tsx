"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { createNotification } from "./NotificationSystem";

export default function CommentBox({ postId }:{ postId: string }) {
  const sb = supabaseBrowser();
  const [text,setText] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { alert("Sign in"); return; }

    const { error, data } = await sb.from("comments").insert({
      post_id: postId, author_id: user.id, content: text
    }).select().single();

    if (error) {
      alert(error.message);
    } else {
      // Get post author and course info for notification
      const { data: post } = await sb
        .from("posts")
        .select("author_id, course_id, content")
        .eq("id", postId)
        .single();

      if (post && post.author_id !== user.id) {
        // Notify the post author about the comment
        await createNotification(
          sb,
          post.author_id,
          "New Comment",
          `Someone commented on your post: "${text.substring(0, 50)}${text.length > 50 ? "..." : ""}"`,
          "comment",
          post.course_id,
          data.id
        );
      }

      setText("");
      location.reload();
    }
  }

  return (
    <form onSubmit={add} className="flex gap-2 mt-2">
      <input className="border rounded-xl px-3 py-2 flex-1" placeholder="Write a comment..."
             value={text} onChange={(e)=>setText(e.target.value)} required />
      <button className="btn btn-secondary">Comment</button>
    </form>
  );
}
