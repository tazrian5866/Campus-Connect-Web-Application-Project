import PageHeader from "@/components/PageHeader";
import { supabaseServer } from "@/lib/supabaseServer";
import { getUserAndProfile } from "@/lib/auth";
import RoleSelect from "@/components/RoleSelect";
import AddUserForm from "@/components/AddUserForm";
import DeleteUserButton from "@/components/DeleteUserButton";
import { redirect } from "next/navigation";

export default async function AdminUsers() {
  const { user, profile } = await getUserAndProfile();
  if (profile?.role !== "admin") redirect("/");

  const sb = await supabaseServer();
  const { data: users } = await sb.from("profiles")
    .select("id,full_name,email,phone,role,created_at")
    .neq("deleted", true)
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader title="Admin • Users" subtitle="Manage user accounts and roles" />

      <div className="mb-6">
        <AddUserForm />
      </div>

      <div className="card p-5 overflow-x-auto">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">All Users ({users?.length || 0})</h3>
          <p className="text-sm text-gray-600">Manage user roles and accounts</p>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(users ?? []).map((u: any) => ( // eslint-disable-line @typescript-eslint/no-explicit-any
              <tr key={u.id} className="border-b last:border-0">
                <td className="py-3">
                  <div className="font-medium">{u.full_name || "No name"}</div>
                  <div className="text-xs text-gray-500">{u.id.slice(0, 8)}...</div>
                </td>
                <td className="py-3">{u.email}</td>
                <td className="py-3">{u.phone || "-"}</td>
                <td className="py-3">
                  <RoleSelect userId={u.id} role={u.role} />
                </td>
                <td className="py-3">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="py-3">
                  <DeleteUserButton
                    userId={u.id}
                    userName={u.full_name || u.email}
                    currentUserId={user?.id || ""}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(!users || users.length === 0) && (
          <div className="text-center py-8 text-gray-500">
            No users found.
          </div>
        )}
      </div>
    </>
  );
}
