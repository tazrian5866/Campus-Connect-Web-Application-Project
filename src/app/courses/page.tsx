import PageHeader from "@/components/PageHeader";
import Link from "next/link";
import { supabaseServer } from "@/lib/supabaseServer";
import { getUserAndProfile } from "@/lib/auth";
import EnrollButton from "@/components/EnrollButton";
import AddCourse from "@/components/AddCourse";

export default async function Courses() {
  const sb = await supabaseServer();
  const { user, profile } = await getUserAndProfile();

  const { data: courses } = await sb.from("courses")
    .select("id,title,description,teacher_id,status,created_at")
    .eq("status","active")
    .neq("deleted", true)
    .order("created_at",{ ascending: false });

  let enrolledIds: string[] = [];
  if (user) {
    const { data: ens } = await sb.from("enrollments").select("course_id").eq("user_id", user.id);
    enrolledIds = (ens ?? []).map(e => e.course_id);
  }

  return (
    <>
      <PageHeader title="Courses" subtitle="Discover and enroll" />
      {profile?.role !== "student" && <AddCourse />}

      <div className="grid gap-4 md:grid-cols-2 mt-4">
        {(courses ?? []).map(c => (
          <div key={c.id} className="card p-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">{c.title}</h3>
              <p className="text-sm text-gray-600">{c.description}</p>
            </div>
            <div className="flex gap-2">
              <Link href={`/courses/${c.id}`} className="btn btn-secondary">Open</Link>
              {user && <EnrollButton courseId={c.id} enrolled={enrolledIds.includes(c.id)} />}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
