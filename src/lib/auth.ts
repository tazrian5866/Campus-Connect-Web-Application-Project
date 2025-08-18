import { supabaseServer } from "./supabaseServer";

export async function getUserAndProfile() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { user: null, profile: null };

  const { data: profile } = await sb.from("profiles").select("*").eq("id", user.id).single();

  // If no profile exists, create one
  if (!profile) {
    const { data: newProfile } = await sb.from("profiles").insert({
      id: user.id,
      full_name: user.user_metadata?.full_name || null,
      email: user.email,
      phone: null,
      avatar_url: null,
      role: "student" // default role
    }).select().single();
    return { user, profile: newProfile };
  }

  return { user, profile };
}
