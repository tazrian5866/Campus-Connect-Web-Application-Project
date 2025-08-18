"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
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

export default function ProfileTestForm({ user, profile }: { user: User; profile: Profile }) {
  const sb = supabaseBrowser();
  const [fullName, setFullName] = useState(profile?.full_name || user.user_metadata?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      console.log("Starting profile update...");
      console.log("User ID:", user.id);
      console.log("Current profile:", profile);

      // Test database connection first
      const { data: testData, error: testError } = await sb.from("profiles").select("count").limit(1);
      console.log("Database test result:", { testData, testError });

      if (testError) {
        throw new Error(`Database connection failed: ${testError.message}`);
      }

      // Simple profile data without file upload
      const profileData = {
        id: user.id,
        full_name: fullName.trim() || null,
        email: user.email,
        phone: phone.trim() || null,
        avatar_url: null, // Skip avatar for now
        role: profile?.role || "student"
      };

      console.log("Profile data to upsert:", profileData);

      // Try upsert
      const { error, data } = await sb.from("profiles").upsert(profileData, {
        onConflict: "id"
      });

      console.log("Upsert result:", { error, data });

      if (error) {
        throw error;
      }

      setMessage("Profile updated successfully! ✓");
      
      // Refresh after delay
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
      <h2 className="text-xl font-semibold mb-4">Profile Test Form</h2>
      
      <form onSubmit={handleSubmit} className="grid gap-4">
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
          {busy ? "Testing..." : "Test Profile Update"}
        </button>

        {/* Message */}
        {message && (
          <p className={`text-sm ${message.includes("✓") ? "text-green-600" : "text-red-600"}`}>
            {message}
          </p>
        )}
      </form>

      {/* Debug Info */}
      <div className="mt-6 p-4 bg-gray-100 rounded-lg">
        <h3 className="font-medium mb-2">Debug Info:</h3>
        <pre className="text-xs overflow-auto">
          {JSON.stringify({ 
            userId: user.id, 
            userEmail: user.email,
            profile: profile,
            userMetadata: user.user_metadata 
          }, null, 2)}
        </pre>
      </div>
    </div>
  );
}
