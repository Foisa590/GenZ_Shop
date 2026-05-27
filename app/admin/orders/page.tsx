import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatBDT, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const supabase = createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("id, status, total, shipping_name, shipping_phone, payment_method, created_at")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">সব অর্ডার</h1>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">কাস্টমার</th>
              <th className="px-4 py-3 font-medium">পেমেন্ট</th>
              <th className="px-4 py-3 font-medium">তারিখ</th>
              <th className="px-4 py-3 font-medium">স্ট্যাটাস</th>
              <th className="px-4 py-3 font-medium text-right">টোটাল</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(orders ?? []).map((o) => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">
                  <Link href={`/admin/orders/${o.id}`} className="text-brand-600 hover:underline">
                    #{o.id.slice(0, 8)}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <div>{o.shipping_name}</div>
                  <div className="text-xs text-gray-500">{o.shipping_phone}</div>
                </td>
                <td className="px-4 py-3 uppercase text-xs">{o.payment_method}</td>
                <td className="px-4 py-3">{formatDate(o.created_at)}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs">{o.status}</span>
                </td>
                <td className="px-4 py-3 text-right font-semibold">
                  {formatBDT(o.total)}
                </td>
              </tr>
            ))}
            {(!orders || orders.length === 0) && (
              <tr>
                <td colSpan={6} className="p-10 text-center text-gray-500">
                  কোনো অর্ডার নেই
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
