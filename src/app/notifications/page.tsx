import PageHeader from "@/components/PageHeader";
import { supabaseServer } from "@/lib/supabaseServer";
import MarkAllRead from "@/components/MarkAllRead";

export default async function NotificationsPage() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return <div className="card p-6">Sign in to view notifications.</div>;

  const { data: notes } = await sb.from("notifications")
    .select("id,type,payload,created_at,read_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader title="Notifications" />
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-gray-600">{(notes ?? []).length} items</div>
        <MarkAllRead />
      </div>
      <div className="grid gap-3">
        {(notes ?? []).map(n => (
          <div key={n.id} className="card p-4">
            <div className="text-sm">
              <b>{n.type}</b> • {new Date(n.created_at).toLocaleString()}
              {n.read_at && <span className="text-xs text-gray-500"> • read</span>}
            </div>
            <pre className="text-xs mt-2 bg-[#f8fafc] p-2 rounded-xl overflow-x-auto">
{JSON.stringify(n.payload, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    </>
  );
}
