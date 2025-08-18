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
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    console.log(`Starting deletion process for user: ${userId}`);

    // Delete in the correct order to avoid foreign key constraints

    // 1. Delete submissions first
    const { error: submissionsError } = await supabaseAdmin.from("submissions").delete().eq("student_id", userId);
    if (submissionsError) console.log("Submissions delete error:", submissionsError);

    // 2. Delete comments
    const { error: commentsError } = await supabaseAdmin.from("comments").delete().eq("author_id", userId);
    if (commentsError) console.log("Comments delete error:", commentsError);

    // 3. Delete posts
    const { error: postsError } = await supabaseAdmin.from("posts").delete().eq("author_id", userId);
    if (postsError) console.log("Posts delete error:", postsError);

    // 4. Delete enrollments
    const { error: enrollmentsError } = await supabaseAdmin.from("enrollments").delete().eq("user_id", userId);
    if (enrollmentsError) console.log("Enrollments delete error:", enrollmentsError);

    // 5. Update courses to remove teacher assignment (don't delete courses)
    const { error: coursesError } = await supabaseAdmin.from("courses").update({ teacher_id: null }).eq("teacher_id", userId);
    if (coursesError) console.log("Courses update error:", coursesError);

    // 6. Delete assignments created by this user
    const { error: assignmentsError } = await supabaseAdmin.from("assignments").delete().eq("created_by", userId);
    if (assignmentsError) console.log("Assignments delete error:", assignmentsError);

    // 7. Finally delete the profile
    const { error: profileError } = await supabaseAdmin.from("profiles").delete().eq("id", userId);

    if (profileError) {
      console.error("Profile delete error:", profileError);
      throw profileError;
    }

    console.log(`Successfully deleted user: ${userId}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
