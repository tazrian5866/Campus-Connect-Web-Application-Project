"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";

export default function EnrollButton({
  courseId,
  enrolled,
}: { courseId: string; enrolled: boolean }) {
  const sb = supabaseBrowser();
  const [busy, setBusy] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(enrolled);

  async function toggle() {
    setBusy(true);
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { alert("Sign in first"); setBusy(false); return; }

    if (!isEnrolled) {
      const { error } = await sb.from("enrollments").insert({ user_id: user.id, course_id: courseId });
      if (error) alert(error.message); else setIsEnrolled(true);
    } else {
      const { error } = await sb.from("enrollments").delete().match({ user_id: user.id, course_id: courseId });
      if (error) alert(error.message); else setIsEnrolled(false);
    }
    setBusy(false);
  }

  return (
    <button onClick={toggle} disabled={busy}
      className={`btn ${isEnrolled ? "btn-secondary" : "btn-primary"}`}>
      {isEnrolled ? "Leave" : "Enroll"}
    </button>
  );
}
