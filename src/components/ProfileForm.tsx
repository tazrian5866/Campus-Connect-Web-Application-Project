"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { uploadAvatar } from "@/lib/upload";
import { User } from "@supabase/supabase-js";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: "admin" | "teacher" | "student";
  created_at: string;
} | null;

export default function ProfileForm({ user, profile }: { user: User; profile: Profile }) {
  const sb = supabaseBrowser();
  const [fullName, setFullName] = useState(profile?.full_name || user.user_metadata?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      let avatar_url = avatarUrl;

      // Upload avatar if a new file is selected
      if (avatar) {
        try {
          avatar_url = await uploadAvatar(sb, user.id, avatar);
          setAvatarUrl(avatar_url); // Update the preview
        } catch (uploadError) {
          throw new Error(`Avatar upload failed: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}`);
        }
      }

      // Update or insert profile
      const profileData = {
        id: user.id,
        full_name: fullName.trim() || null,
        email: user.email,
        phone: phone.trim() || null,
        avatar_url: avatar_url || null,
        role: profile?.role || "student"
      };

      // First try to update existing profile
      const { error: updateError } = await sb
        .from("profiles")
        .update({
          full_name: profileData.full_name,
          phone: profileData.phone,
          avatar_url: profileData.avatar_url
        })
        .eq("id", user.id);

      if (updateError) {
        // If update fails, try to insert new profile
        console.log("Update failed, trying insert:", updateError);
        const { error: insertError } = await sb.from("profiles").insert(profileData);

        if (insertError) {
          console.error("Profile insert error:", insertError);
          throw new Error(`Failed to save profile: ${insertError.message}`);
        }
      }

      setMessage("Profile updated successfully! ✓");
      setAvatar(null);

      // Refresh the page after a short delay to show updated data
      setTimeout(() => {
        window.location.reload();
      }, 1500);

    } catch (error: unknown) {
      console.error("Profile update error:", error);
      setMessage(error instanceof Error ? error.message : "An error occurred");
    }

    setBusy(false);
  }

  return (
    <div className="card p-6">
      <form onSubmit={handleSubmit} className="grid gap-4">
        {/* Avatar Section */}
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl text-gray-500">
                {(fullName || user.email || "U").charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Profile Picture</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setAvatar(e.target.files?.[0] || null)}
              className="text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">JPG, PNG, GIF up to 5MB</p>
          </div>
        </div>

        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="border rounded-xl px-3 py-2 w-full"
            placeholder="Enter your full name"
            required
          />
        </div>

        {/* Email (read-only) */}
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            value={user.email || ""}
            className="border rounded-xl px-3 py-2 w-full bg-gray-50"
            disabled
          />
          <p className="text-xs text-gray-500 mt-1">Email cannot be changed here</p>
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium mb-1">Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="border rounded-xl px-3 py-2 w-full"
            placeholder="Enter your phone number"
          />
        </div>

        {/* Role (read-only) */}
        <div>
          <label className="block text-sm font-medium mb-1">Role</label>
          <input
            type="text"
            value={profile?.role || "student"}
            className="border rounded-xl px-3 py-2 w-full bg-gray-50 capitalize"
            disabled
          />
          <p className="text-xs text-gray-500 mt-1">Role is managed by administrators</p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={busy}
          className="btn btn-primary"
        >
          {busy ? "Updating..." : "Update Profile"}
        </button>

        {/* Message */}
        {message && (
          <p className={`text-sm ${message.includes("✓") ? "text-green-600" : "text-red-600"}`}>
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
