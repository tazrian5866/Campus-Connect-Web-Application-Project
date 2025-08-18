"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";
import { UserCheck, X } from "lucide-react";

interface AssignTeacherFormProps {
  courseId: string;
  courseTitle: string;
  currentTeacherId?: string;
  currentTeacherName?: string;
  teachers: Array<{
    id: string;
    full_name: string;
    email: string;
  }>;
}

export default function AssignTeacherForm({ 
  courseId, 
  courseTitle, 
  currentTeacherId, 
  currentTeacherName,
  teachers 
}: AssignTeacherFormProps) {
  const sb = supabaseBrowser();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState(currentTeacherId || "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await sb
        .from("courses")
        .update({ 
          teacher_id: selectedTeacherId || null 
        })
        .eq("id", courseId);

      if (error) throw error;

      alert("Teacher assignment updated successfully!");
      setIsOpen(false);
      window.location.reload();
    } catch (error) {
      alert(`Error updating teacher assignment: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    setLoading(false);
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-secondary flex items-center gap-2 text-sm"
        title="Assign teacher to this course"
      >
        <UserCheck size={14} />
        {currentTeacherName ? "Change Teacher" : "Assign Teacher"}
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Assign Teacher</h3>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600">
            <strong>Course:</strong> {courseTitle}
          </p>
          {currentTeacherName && (
            <p className="text-sm text-gray-600">
              <strong>Current Teacher:</strong> {currentTeacherName}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Select Teacher</label>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            >
              <option value="">No teacher assigned</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.full_name || teacher.email}
                </option>
              ))}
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
              {loading ? "Updating..." : "Update Assignment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
