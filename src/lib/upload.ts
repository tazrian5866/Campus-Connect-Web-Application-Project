"use client";
import { SupabaseClient } from "@supabase/supabase-js";

export async function uploadToBucket(
  sb: SupabaseClient,
  uid: string,
  courseId: string,
  file: File
) {
  try {
    if (file.size > 25 * 1024 * 1024) throw new Error("File too large (25 MB max)");

    // Create a unique path for the file
    const fileExt = file.name.split('.').pop();
    const fileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_'); // Sanitize filename
    const path = `assignments/${uid}/${courseId}/${Date.now()}-${fileName}`;

    console.log("Uploading file to path:", path);

    // Upload the file
    const { data, error } = await sb.storage
      .from("uploads")
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error("Upload error:", error);
      throw new Error(`Upload failed: ${error.message}`);
    }

    console.log("Upload successful:", data);

    // Get the public URL for the uploaded file
    const { data: urlData } = sb.storage.from("uploads").getPublicUrl(path);

    console.log("Public URL:", urlData.publicUrl);
    return urlData.publicUrl;
  } catch (error) {
    console.error("Upload function error:", error);
    throw error;
  }
}

export async function uploadAvatar(
  sb: SupabaseClient,
  uid: string,
  file: File
) {
  if (file.size > 5 * 1024 * 1024) throw new Error("Avatar too large (5 MB max)");

  // Create a unique path for the avatar
  const fileExt = file.name.split('.').pop();
  const path = `avatars/${uid}/${Date.now()}.${fileExt}`;

  const { error } = await sb.storage.from("uploads").upload(path, file, { upsert: true });
  if (error) throw error;

  // Get the public URL for the uploaded avatar
  const { data } = sb.storage.from("uploads").getPublicUrl(path);
  return data.publicUrl;
}
