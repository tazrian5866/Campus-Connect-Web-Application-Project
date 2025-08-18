import PageHeader from "@/components/PageHeader";
import { supabaseServer } from "@/lib/supabaseServer";
import { getUserAndProfile } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, BookOpen, MessageSquare, FileText, TrendingUp } from "lucide-react";

export default async function AdminHome() {
  const { profile } = await getUserAndProfile();
  if (profile?.role !== "admin") redirect("/");

  const sb = await supabaseServer();

  // Get statistics (excluding deleted items)
  const [
    { count: totalUsers },
    { count: totalCourses },
    { count: totalPosts },
    { count: totalAssignments },
    { data: usersByRole },
    { data: coursesByStatus },
    { data: unassignedCourses }
  ] = await Promise.all([
    sb.from("profiles").select("*", { count: "exact", head: true }).neq("deleted", true),
    sb.from("courses").select("*", { count: "exact", head: true }).neq("deleted", true),
    sb.from("posts").select("*", { count: "exact", head: true }),
    sb.from("assignments").select("*", { count: "exact", head: true }),
    sb.from("profiles").select("role").neq("deleted", true).order("role"),
    sb.from("courses").select("status").neq("deleted", true).order("status"),
    sb.from("courses").select("id,title").is("teacher_id", null).eq("status", "active").neq("deleted", true)
  ]);

  const roleStats = usersByRole?.reduce((acc: any, user: any) => {
    acc[user.role] = (acc[user.role] || 0) + 1;
    return acc;
  }, {}) || {};

  const statusStats = coursesByStatus?.reduce((acc: any, course: any) => {
    acc[course.status] = (acc[course.status] || 0) + 1;
    return acc;
  }, {}) || {};

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle="System overview and management" />

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="size-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="text-blue-600" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{totalUsers || 0}</div>
              <div className="text-sm text-gray-600">Total Users</div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="size-12 bg-green-100 rounded-xl flex items-center justify-center">
              <BookOpen className="text-green-600" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{totalCourses || 0}</div>
              <div className="text-sm text-gray-600">Total Courses</div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="size-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <MessageSquare className="text-purple-600" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{totalPosts || 0}</div>
              <div className="text-sm text-gray-600">Total Posts</div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3">
            <div className="size-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <FileText className="text-orange-600" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{totalAssignments || 0}</div>
              <div className="text-sm text-gray-600">Assignments</div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-600" />
            User Breakdown
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Admins:</span>
              <span className="font-medium">{roleStats.admin || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Teachers:</span>
              <span className="font-medium">{roleStats.teacher || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Students:</span>
              <span className="font-medium">{roleStats.student || 0}</span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <BookOpen size={20} className="text-green-600" />
            Course Status
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Active:</span>
              <span className="font-medium text-green-600">{statusStats.active || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Archived:</span>
              <span className="font-medium text-orange-600">{statusStats.archived || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Unassigned Teachers:</span>
              <span className="font-medium text-red-600">{unassignedCourses?.length || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Management Links */}
      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/admin/users" className="card p-6 hover:shadow-md transition group">
          <div className="flex items-center gap-3">
            <div className="size-12 bg-red-100 rounded-xl flex items-center justify-center group-hover:bg-red-200 transition-colors">
              <Users className="text-red-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Manage Users</h3>
              <p className="text-gray-600 text-sm">Add, remove, and change user roles</p>
            </div>
          </div>
        </Link>

        <Link href="/admin/courses" className="card p-6 hover:shadow-md transition group">
          <div className="flex items-center gap-3">
            <div className="size-12 bg-red-100 rounded-xl flex items-center justify-center group-hover:bg-red-200 transition-colors">
              <BookOpen className="text-red-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Manage Courses</h3>
              <p className="text-gray-600 text-sm">Archive, activate, and delete courses</p>
            </div>
          </div>
        </Link>
      </div>
    </>
  );
}
