import PageHeader from "@/components/PageHeader";
import { getUserAndProfile } from "@/lib/auth";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";
import DebugUpload from "@/components/DebugUpload";

export default async function ProfilePage() {
  const { user, profile } = await getUserAndProfile();
  if (!user) redirect("/auth");

  return (
    <>
      <PageHeader title="My Profile" subtitle="Manage your personal information" />
      <div className="max-w-2xl mx-auto space-y-6">
        <DebugUpload />
        <ProfileForm user={user} profile={profile} />
      </div>
    </>
  );
}
