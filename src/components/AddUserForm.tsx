"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { UserPlus, X } from "lucide-react";

export default function AddUserForm() {
  const sb = supabaseBrowser();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    phone: "",
    role: "student" as "admin" | "teacher" | "student"
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      // Generate a random UUID for the user
      const userId = crypto.randomUUID();

      // Create profile entry directly (simplified approach)
      const { error: profileError } = await sb
        .from("profiles")
        .insert({
          id: userId,
          email: formData.email,
          full_name: formData.full_name,
          phone: formData.phone,
          role: formData.role
        });

      if (profileError) throw profileError;

      alert(`User profile created successfully!\nEmail: ${formData.email}\nRole: ${formData.role}\n\nThe user can now sign up with this email address.`);
      setFormData({
        email: "",
        full_name: "",
        phone: "",
        role: "student"
      });
      setIsOpen(false);
      window.location.reload();
    } catch (error) {
      alert(`Error creating user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    setLoading(false);
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-primary flex items-center gap-2"
      >
        <UserPlus size={16} />
        Add New User
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Add New User</h3>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="user@example.com"
            />
          </div>



          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="+1234567890"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as "admin" | "teacher" | "student" }))}
              className="w-full border rounded-lg px-3 py-2"
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 btn btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 btn btn-primary"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
