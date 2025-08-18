import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function DELETE(request: NextRequest) {
  try {
    // Create admin client with service role key
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json({ error: "Course ID required" }, { status: 400 });
    }

    console.log(`Starting deletion process for course: ${courseId}`);

    // Delete in the correct order to avoid foreign key constraints

    // 1. Get all assignments for this course
    const { data: assignments } = await supabaseAdmin
      .from("assignments")
      .select("id")
      .eq("course_id", courseId);

    const assignmentIds = assignments?.map(a => a.id) || [];
    console.log(`Found ${assignmentIds.length} assignments to delete`);

    // 2. Delete submissions for these assignments
    if (assignmentIds.length > 0) {
      const { error: submissionsError } = await supabaseAdmin.from("submissions").delete().in("assignment_id", assignmentIds);
      if (submissionsError) console.log("Submissions delete error:", submissionsError);
    }

    // 3. Get all posts for this course
    const { data: posts } = await supabaseAdmin
      .from("posts")
      .select("id")
      .eq("course_id", courseId);

    const postIds = posts?.map(p => p.id) || [];
    console.log(`Found ${postIds.length} posts to delete`);

    // 4. Delete comments for these posts
    if (postIds.length > 0) {
      const { error: commentsError } = await supabaseAdmin.from("comments").delete().in("post_id", postIds);
      if (commentsError) console.log("Comments delete error:", commentsError);
    }

    // 5. Delete posts
    const { error: postsError } = await supabaseAdmin.from("posts").delete().eq("course_id", courseId);
    if (postsError) console.log("Posts delete error:", postsError);

    // 6. Delete assignments
    const { error: assignmentsError } = await supabaseAdmin.from("assignments").delete().eq("course_id", courseId);
    if (assignmentsError) console.log("Assignments delete error:", assignmentsError);

    // 7. Delete enrollments
    const { error: enrollmentsError } = await supabaseAdmin.from("enrollments").delete().eq("course_id", courseId);
    if (enrollmentsError) console.log("Enrollments delete error:", enrollmentsError);

    // 8. Finally delete the course
    const { error: courseError } = await supabaseAdmin.from("courses").delete().eq("id", courseId);

    if (courseError) {
      console.error("Course delete error:", courseError);
      throw courseError;
    }

    console.log(`Successfully deleted course: ${courseId}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete course error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
