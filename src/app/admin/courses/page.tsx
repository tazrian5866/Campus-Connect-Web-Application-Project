import PageHeader from "@/components/PageHeader";
import { supabaseServer } from "@/lib/supabaseServer";
import { getUserAndProfile } from "@/lib/auth";
import { redirect } from "next/navigation";
import CourseAdminActions from "@/components/CourseAdminActions";
import AssignTeacherForm from "@/components/AssignTeacherForm";

export default async function AdminCourses() {
  const { profile } = await getUserAndProfile();
  if (profile?.role !== "admin") redirect("/");

  const sb = await supabaseServer();
  const { data: courses } = await sb
    .from("courses")
    .select("id,title,status,created_at,teacher_id,profiles!teacher_id(full_name)")
    .neq("deleted", true)
    .order("created_at",{ ascending:false });

  // Get all teachers for assignment
  const { data: teachers } = await sb
    .from("profiles")
    .select("id,full_name,email")
    .eq("role", "teacher")
    .order("full_name");

  return (
    <>
      <PageHeader title="Admin • Courses" subtitle="Manage all courses in the system" />

      <div className="mb-4">
        <div className="text-sm text-gray-600">
          Total courses: {courses?.length || 0} •
          Active: {courses?.filter(c => c.status === 'active').length || 0} •
          Archived: {courses?.filter(c => c.status === 'archived').length || 0}
        </div>
      </div>

      <div className="grid gap-4">
        {(courses ?? []).map((c: any) => ( // eslint-disable-line @typescript-eslint/no-explicit-any
          <div key={c.id} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <div className="font-semibold text-lg">{c.title}</div>
                <div className="text-sm text-gray-600 mt-1">
                  Teacher: {c.profiles?.full_name ?? "Unassigned"} •
                  Status: <span className={`font-medium ${c.status === 'active' ? 'text-green-600' : 'text-orange-600'}`}>
                    {c.status}
                  </span> •
                  Created: {new Date(c.created_at).toLocaleDateString()}
                </div>
              </div>
              <CourseAdminActions
                id={c.id}
                status={c.status as "active" | "archived"}
                title={c.title}
              />
            </div>
            <div className="flex justify-start">
              <AssignTeacherForm
                courseId={c.id}
                courseTitle={c.title}
                currentTeacherId={c.teacher_id}
                currentTeacherName={c.profiles?.full_name}
                teachers={teachers || []}
              />
            </div>
          </div>
        ))}
      </div>

      {(!courses || courses.length === 0) && (
        <div className="card p-8 text-center">
          <div className="text-gray-500">
            No courses found.
          </div>
        </div>
      )}
    </>
  );
}
