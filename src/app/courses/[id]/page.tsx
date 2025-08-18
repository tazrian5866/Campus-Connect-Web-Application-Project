import PageHeader from "@/components/PageHeader";
import { supabaseServer } from "@/lib/supabaseServer";
import { getUserAndProfile } from "@/lib/auth";
import NewAssignment from "@/components/NewAssignment";
import SubmitAssignment from "@/components/SubmitAssignment";
import NewPost from "@/components/NewPost";
import CommentBox from "@/components/CommentBox";
import SubmissionsList from "@/components/SubmissionsList";


export default async function CourseDetail({ params }:{ params: Promise<{ id:string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { user, profile } = await getUserAndProfile();

  const { data: course } = await sb.from("courses").select("*").eq("id", id).single();
  if (!course) return <div className="card p-6">Course not found.</div>;

  const { data: assignments } = await sb.from("assignments")
    .select("id,title,description,due_at,created_at,attachment_url").eq("course_id", id).order("due_at");

  const { data: posts } = await sb.from("posts")
    .select("id,content,author_id,created_at,image_url,attachment_url,profiles!author_id(full_name,avatar_url)")
    .eq("course_id", id)
    .order("created_at",{ascending:false});

  const isTeacher = user?.id === course.teacher_id || profile?.role === "admin";

  return (
    <>
      <PageHeader title={course.title} subtitle={course.description ?? ""} />

      {/* Assignments */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <div className="card p-5">
            <h3 className="font-semibold mb-3">Assignments</h3>
            <ul className="space-y-4">
              {(assignments ?? []).map(a => (
                <li key={a.id} className="border-t pt-3 first:border-t-0 first:pt-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium">{a.title}</div>
                      <div className="text-sm text-gray-600">{a.description}</div>
                      {a.due_at && <div className="text-xs text-gray-500 mt-1">Due: {new Date(a.due_at).toLocaleString()}</div>}
                      {a.attachment_url && (
                        <div className="mt-2">
                          <div className="inline-flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                            <a
                              className="text-sm text-gray-700 hover:text-gray-900 font-medium"
                              href={a.attachment_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Download assignment file
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  {/* Student submission form */}
                  {!isTeacher && user && (
                    <div className="mt-3">
                      <SubmitAssignment assignmentId={a.id} courseId={id} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
          {/* Teacher creates assignment */}
          {isTeacher && <div className="mt-4"><NewAssignment courseId={id} /></div>}
          {isTeacher && (assignments ?? []).map(a => (
            <div key={a.id} className="card p-5 mt-4">
              <h4 className="font-semibold">Submissions • {a.title}</h4>
              {/* Teacher grading list */}
              {/* Server/Client boundary satisfied */}
              <SubmissionsList assignmentId={a.id} />
            </div>
          ))}

        </div>

        {/* Feed */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Feed Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-100">
            <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-6a2 2 0 012-2h8z" />
              </svg>
              Course Feed
            </h3>
          </div>

          <div className="p-6">
            {user && (
              <div className="mb-6">
                <NewPost courseId={id} />
              </div>
            )}

            <div className="space-y-6 max-h-96 overflow-y-auto">
              {(posts ?? []).map((p: any) => (
                <div key={p.id} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors duration-200">
                  {/* Post Author */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold shadow-md">
                      {p.profiles?.avatar_url ? (
                        <img
                          src={p.profiles.avatar_url}
                          alt="Profile"
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-sm">{(p.profiles?.full_name || p.profiles?.email || "U").charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">
                        {p.profiles?.full_name || p.profiles?.email || "Anonymous"}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {new Date(p.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Post Content */}
                  <div className="text-gray-800 leading-relaxed mb-3">{p.content}</div>

                  {/* Display image if attached */}
                  {p.image_url && (
                    <div className="mb-3">
                      <a href={p.image_url} target="_blank" rel="noopener noreferrer">
                        <img
                          src={p.image_url}
                          alt="Post image"
                          className="max-w-full h-auto rounded-lg border cursor-pointer hover:opacity-95 transition-opacity shadow-sm"
                          style={{ maxHeight: '300px', width: 'auto' }}
                        />
                      </a>
                    </div>
                  )}

                  {/* Display attachment link if attached */}
                  {p.attachment_url && (
                    <div className="mb-3">
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                        </svg>
                        <a
                          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                          href={p.attachment_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Download attachment
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Comments Section */}
                  <div className="border-t border-gray-200 pt-3 mt-3">
                    <CommentList postId={p.id} />
                    {user && <CommentBox postId={p.id} />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* Inline server component to fetch & render comments */
async function CommentList({ postId }:{ postId:string }) {
  const sb = await supabaseServer();
  const { data: comments } = await sb.from("comments")
    .select("id,content,author_id,created_at,profiles!author_id(full_name,avatar_url)")
    .eq("post_id", postId)
    .order("created_at");

  return (
    <div className="space-y-3">
      {(comments ?? []).map((c: any) => (
        <div key={c.id} className="flex items-start gap-3">
          {/* Profile Picture */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-white font-semibold text-xs flex-shrink-0 shadow-sm">
            {c.profiles?.avatar_url ? (
              <img
                src={c.profiles.avatar_url}
                alt="Profile"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span>{(c.profiles?.full_name || c.profiles?.email || "U").charAt(0).toUpperCase()}</span>
            )}
          </div>

          {/* Comment Content */}
          <div className="flex-1">
            <div className="bg-white rounded-lg px-3 py-2 border border-gray-200 shadow-sm">
              <div className="font-semibold text-gray-900 text-sm mb-1">
                {c.profiles?.full_name || c.profiles?.email || "Anonymous"}
              </div>
              <div className="text-gray-700 text-sm">
                {c.content}
              </div>
            </div>
            <div className="text-xs text-gray-500 mt-1 ml-3 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {new Date(c.created_at).toLocaleString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
