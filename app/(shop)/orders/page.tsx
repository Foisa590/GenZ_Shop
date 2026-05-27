import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatBDT, formatDate } from "@/lib/utils";

const statusLabel: Record<string, string> = {
  pending: "অপেক্ষমাণ",
  confirmed: "নিশ্চিত",
  shipped: "পাঠানো হয়েছে",
  delivered: "ডেলিভারি হয়েছে",
  cancelled: "বাতিল",
};

const statusColor: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default async function OrdersPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/orders");

  const { data: orders } = await supabase
    .from("orders")
    .select("id, status, total, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="container-x py-8">
      <h1 className="text-2xl font-bold mb-6">আমার অর্ডার</h1>

      {!orders || orders.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-gray-600">এখনো কোনো অর্ডার নেই।</p>
          <Link href="/products" className="btn-primary mt-4">
            শপিং শুরু করুন
          </Link>
        </div>
      ) : (
        <div className="card divide-y">
          {orders.map((o) => (
            <Link
              href={`/orders/${o.id}`}
              key={o.id}
              className="flex items-center justify-between p-4 hover:bg-gray-50"
            >
              <div>
                <div className="font-mono text-xs text-gray-500">
                  #{o.id.slice(0, 8)}
                </div>
                <div className="text-sm text-gray-600">
                  {formatDate(o.created_at)}
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-brand-600">
                  {formatBDT(o.total)}
                </div>
                <span
                  className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                    statusColor[o.status] || "bg-gray-100"
                  }`}
                >
                  {statusLabel[o.status] || o.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
