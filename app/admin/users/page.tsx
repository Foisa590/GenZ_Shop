import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const supabase = createClient();
  const { data: users } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, created_at")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">ইউজার সমূহ</h1>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">নাম</th>
              <th className="px-4 py-3 font-medium">ফোন</th>
              <th className="px-4 py-3 font-medium">রোল</th>
              <th className="px-4 py-3 font-medium">যোগদান</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(users ?? []).map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{u.full_name || "—"}</td>
                <td className="px-4 py-3">{u.phone || "—"}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      u.role === "admin"
                        ? "bg-brand-100 text-brand-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3">{formatDate(u.created_at)}</td>
              </tr>
            ))}
            {(!users || users.length === 0) && (
              <tr>
                <td colSpan={4} className="p-10 text-center text-gray-500">
                  কোনো ইউজার নেই
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <p className="border-t bg-gray-50 p-3 text-xs text-gray-500">
          💡 অ্যাডমিন বানাতে: Supabase SQL editor-এ <code className="font-mono">update profiles set role=&apos;admin&apos; where id = &apos;USER_ID&apos;;</code>
        </p>
      </div>
    </div>
  );
}
