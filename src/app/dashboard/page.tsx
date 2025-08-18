import { supabaseServer } from "@/lib/supabaseServer";
import { getUserAndProfile } from "@/lib/auth";
import Link from "next/link";
import { GraduationCap, BookOpen, Users, TrendingUp, Calendar, MessageCircle, Heart, Share2, Shield, Settings, UserPlus } from "lucide-react";

export default async function Dashboard() {
  const sb = await supabaseServer();
  const { user, profile } = await getUserAndProfile();
  if (!user) return <div className="card p-6">Sign in to view your dashboard.</div>;

  const { data: myCourses } = await sb
    .from("enrollments").select("course_id, courses:course_id (id,title)")
    .eq("user_id", user.id);

  const { data: teaching } = await sb
    .from("courses").select("id,title").eq("teacher_id", user.id).neq("deleted", true);

  // Get all posts from enrolled courses and teaching courses
  const allCourseIds = [
    ...(myCourses ?? []).map((e: any) => e.course_id),
    ...(teaching ?? []).map((c: any) => c.id)
  ];

  const { data: allPosts } = await sb
    .from("posts")
    .select("id,content,author_id,created_at,image_url,attachment_url,course_id,profiles!author_id(full_name,avatar_url,email),courses!course_id(title)")
    .in("course_id", allCourseIds)
    .order("created_at", { ascending: false })
    .limit(20);

  const totalCourses = (myCourses?.length || 0) + (teaching?.length || 0);
  const totalPosts = allPosts?.length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0 opacity-30">
          <div className="w-full h-full" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>

        <div className="relative container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="size-16 grid place-items-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <GraduationCap size={32} />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold">CampusConnect</h1>
            </div>

            <p className="text-xl md:text-2xl text-blue-100 mb-2">
              Connecting Minds, Building Futures
            </p>
            <p className="text-lg text-blue-200 max-w-2xl mx-auto">
              Your digital learning hub where education meets innovation. Connect, learn, and grow with our comprehensive learning management system.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-6 mt-8">
              <Link href="/courses" className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-xl font-semibold transition-colors">
                Explore Courses
              </Link>
              <Link href="/profile" className="border-2 border-white/30 text-white hover:bg-white/10 px-8 py-3 rounded-xl font-semibold transition-colors">
                My Profile
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container mx-auto px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border">
            <div className="flex items-center gap-3">
              <div className="size-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <BookOpen className="text-blue-600" size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{totalCourses}</div>
                <div className="text-sm text-gray-600">My Courses</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border">
            <div className="flex items-center gap-3">
              <div className="size-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Users className="text-green-600" size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{teaching?.length || 0}</div>
                <div className="text-sm text-gray-600">Teaching</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border">
            <div className="flex items-center gap-3">
              <div className="size-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="text-purple-600" size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{totalPosts}</div>
                <div className="text-sm text-gray-600">Recent Posts</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border">
            <div className="flex items-center gap-3">
              <div className="size-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Calendar className="text-orange-600" size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">Active</div>
                <div className="text-sm text-gray-600">Status</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Sidebar - Quick Access */}
          <div className="lg:col-span-1 space-y-6">
            {/* My Courses */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BookOpen size={20} className="text-blue-600" />
                My Courses
              </h3>
              {(myCourses ?? []).length === 0 ? (
                <p className="text-gray-600 text-sm">You're not enrolled in any courses yet.</p>
              ) : (
                <ul className="space-y-3">
                  {(myCourses ?? []).map((e: any) => (
                    <li key={e.courses.id}>
                      <Link href={`/courses/${e.courses.id}`} className="block p-3 rounded-lg hover:bg-blue-50 transition-colors">
                        <div className="font-medium text-gray-900">{e.courses.title}</div>
                        <div className="text-sm text-gray-600">Course</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Teaching */}
            {(teaching ?? []).length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Users size={20} className="text-green-600" />
                  Teaching
                </h3>
                <ul className="space-y-3">
                  {(teaching ?? []).map((c: any) => (
                    <li key={c.id}>
                      <Link href={`/courses/${c.id}`} className="block p-3 rounded-lg hover:bg-green-50 transition-colors">
                        <div className="font-medium text-gray-900">{c.title}</div>
                        <div className="text-sm text-gray-600">Teaching</div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Admin Panel */}
            {profile?.role === "admin" && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-red-200">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Shield size={20} className="text-red-600" />
                  Admin Panel
                </h3>
                <ul className="space-y-3">
                  <li>
                    <Link href="/admin/users" className="block p-3 rounded-lg hover:bg-red-50 transition-colors text-red-600 font-medium flex items-center gap-2">
                      <Users size={16} />
                      Manage Users
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/courses" className="block p-3 rounded-lg hover:bg-red-50 transition-colors text-red-600 font-medium flex items-center gap-2">
                      <BookOpen size={16} />
                      Manage Courses
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin" className="block p-3 rounded-lg hover:bg-red-50 transition-colors text-red-600 font-medium flex items-center gap-2">
                      <Settings size={16} />
                      Admin Dashboard
                    </Link>
                  </li>
                </ul>
              </div>
            )}

            {/* Quick Links */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border">
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/courses" className="block p-3 rounded-lg hover:bg-gray-50 transition-colors text-blue-600 font-medium">
                    Browse All Courses
                  </Link>
                </li>
                {profile?.role !== "student" && (
                  <li>
                    <Link href="/courses" className="block p-3 rounded-lg hover:bg-gray-50 transition-colors text-purple-600 font-medium">
                      Create New Course
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Center - Feed */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg border">
              <div className="p-6 border-b">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <MessageCircle size={24} className="text-purple-600" />
                  Recent Activity Feed
                </h2>
                <p className="text-gray-600 text-sm mt-1">Stay updated with the latest posts from your courses</p>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {(allPosts ?? []).length === 0 ? (
                  <div className="p-8 text-center">
                    <div className="size-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageCircle size={24} className="text-gray-400" />
                    </div>
                    <p className="text-gray-600">No recent activity in your courses.</p>
                    <p className="text-sm text-gray-500 mt-1">Posts from your enrolled courses will appear here.</p>
                  </div>
                ) : (
                  <div className="divide-y">
                    {(allPosts ?? []).map((post: any) => (
                      <div key={post.id} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start gap-3">
                          <div className="size-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                            {(post.profiles?.full_name || post.profiles?.email || "U").charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-gray-900">
                                {post.profiles?.full_name || post.profiles?.email || "Unknown User"}
                              </span>
                              <span className="text-sm text-gray-500">•</span>
                              <span className="text-sm text-gray-500">
                                {post.courses?.title || "Unknown Course"}
                              </span>
                              <span className="text-sm text-gray-500">•</span>
                              <span className="text-sm text-gray-500">
                                {new Date(post.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-gray-700 mb-3">{post.content}</p>
                            {post.image_url && (
                              <img
                                src={post.image_url}
                                alt="Post image"
                                className="rounded-lg max-w-full h-auto mb-3"
                              />
                            )}
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <button className="flex items-center gap-1 hover:text-red-500 transition-colors">
                                <Heart size={16} />
                                Like
                              </button>
                              <button className="flex items-center gap-1 hover:text-blue-500 transition-colors">
                                <MessageCircle size={16} />
                                Comment
                              </button>
                              <button className="flex items-center gap-1 hover:text-green-500 transition-colors">
                                <Share2 size={16} />
                                Share
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
