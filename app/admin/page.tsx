import Link from "next/link";
import { Package, ShoppingCart, Users, DollarSign } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatBDT, formatDate } from "@/lib/utils";

export default async function AdminDashboard() {
  const supabase = createClient();

  const [
    { count: productCount },
    { count: orderCount },
    { count: userCount },
    { data: revenueRows },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("total").neq("status", "cancelled"),
    supabase
      .from("orders")
      .select("id, total, status, shipping_name, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const revenue =
    revenueRows?.reduce((s: number, r: any) => s + Number(r.total), 0) ?? 0;

  const stats = [
    { label: "মোট রাজস্ব", value: formatBDT(revenue), icon: DollarSign, color: "from-green-500 to-emerald-500" },
    { label: "মোট অর্ডার", value: orderCount ?? 0, icon: ShoppingCart, color: "from-blue-500 to-cyan-500" },
    { label: "মোট পণ্য", value: productCount ?? 0, icon: Package, color: "from-purple-500 to-pink-500" },
    { label: "মোট ইউজার", value: userCount ?? 0, icon: Users, color: "from-orange-500 to-red-500" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">ড্যাশবোর্ড</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${s.color} text-white`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="text-sm text-gray-500">{s.label}</div>
            <div className="text-2xl font-bold mt-1">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card mt-8">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-semibold">সাম্প্রতিক অর্ডার</h2>
          <Link href="/admin/orders" className="text-sm text-brand-600 hover:underline">
            সব দেখুন →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">অর্ডার ID</th>
                <th className="px-5 py-3 font-medium">কাস্টমার</th>
                <th className="px-5 py-3 font-medium">তারিখ</th>
                <th className="px-5 py-3 font-medium">স্ট্যাটাস</th>
                <th className="px-5 py-3 font-medium text-right">টোটাল</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(recentOrders ?? []).map((o) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-mono text-xs">
                    <Link href={`/admin/orders/${o.id}`} className="text-brand-600 hover:underline">
                      #{o.id.slice(0, 8)}
                    </Link>
                  </td>
                  <td className="px-5 py-3">{o.shipping_name}</td>
                  <td className="px-5 py-3">{formatDate(o.created_at)}</td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs">
                      {o.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-semibold">
                    {formatBDT(o.total)}
                  </td>
                </tr>
              ))}
              {(!recentOrders || recentOrders.length === 0) && (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-gray-500">
                    এখনো কোনো অর্ডার নেই
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
