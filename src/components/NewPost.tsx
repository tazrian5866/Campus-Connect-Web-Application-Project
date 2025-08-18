"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { uploadToBucket } from "@/lib/upload";
import { notifyCourseMembers } from "./NotificationSystem";

export default function NewPost({ courseId }:{ courseId: string }) {
  const sb = supabaseBrowser();
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  async function createPost(e: React.FormEvent) {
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

      let image_url: string | null = null;
      let attachment_url: string | null = null;

      // Upload image if provided
      if (image) {
        image_url = await uploadToBucket(sb, user.id, courseId, image);
      }

      // Upload attachment if provided
      if (attachment) {
        attachment_url = await uploadToBucket(sb, user.id, courseId, attachment);
      }

      const { error, data } = await sb.from("posts").insert({
        course_id: courseId,
        author_id: user.id,
        content: content.trim(),
        image_url,
        attachment_url
      }).select().single();

      if (error) throw error;

      // Send notifications to course members
      if (data) {
        await notifyCourseMembers(
          sb,
          courseId,
          "New Post",
          `New post in course: "${content.substring(0, 50)}${content.length > 50 ? "..." : ""}"`,
          "post",
          user.id,
          data.id
        );
      }

      setContent("");
      setImage(null);
      setAttachment(null);
      setMessage("Post created successfully! ✓");

      setTimeout(() => {
        location.reload();
      }, 1500);

    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : "An error occurred");
    }

    setBusy(false);
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
      <form onSubmit={createPost} className="space-y-4">
        <textarea
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="Share something with the class..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows={3}
        />

        {/* Upload Options */}
        <div className="flex gap-4">
          {/* Image upload */}
          <div className="flex-1">
            <label className="flex items-center gap-2 px-3 py-2 bg-green-50 text-green-700 rounded-lg cursor-pointer hover:bg-green-100 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-sm font-medium">Photo</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                accept="image/*"
              />
            </label>
            {image && (
              <p className="text-xs text-gray-600 mt-1">
                📷 {image.name} ({(image.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>

          {/* File attachment */}
          <div className="flex-1">
            <label className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              <span className="text-sm font-medium">File</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                accept=".pdf,.doc,.docx,.txt,.zip,.rar"
              />
            </label>
            {attachment && (
              <p className="text-xs text-gray-600 mt-1">
                📎 {attachment.name} ({(attachment.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex-1">
            {message && (
              <p className={`text-sm ${message.includes("✓") ? "text-green-600" : "text-red-600"}`}>
                {message}
              </p>
            )}
          </div>
          <button
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            disabled={busy || !content.trim()}
          >
            {busy ? "Posting..." : "Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
