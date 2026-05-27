import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatBDT, formatDate } from "@/lib/utils";
import { OrderStatusForm } from "./OrderStatusForm";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const [{ data: order }, { data: items }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", params.id).single(),
    supabase.from("order_items").select("*").eq("order_id", params.id),
  ]);
  if (!order) notFound();

  return (
    <div className="max-w-4xl">
      <Link href="/admin/orders" className="text-sm text-brand-600 hover:underline">
        ← সব অর্ডার
      </Link>
      <h1 className="text-2xl font-bold mt-2 mb-6">
        অর্ডার <span className="font-mono text-base text-gray-500">#{order.id.slice(0, 8)}</span>
      </h1>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-semibold mb-3">কাস্টমার</h3>
          <div className="text-sm space-y-1">
            <div className="font-medium">{order.shipping_name}</div>
            <div>{order.shipping_phone}</div>
            <div>{order.shipping_address}</div>
            <div>{order.shipping_city}</div>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold mb-3">অর্ডার তথ্য</h3>
          <div className="text-sm space-y-1">
            <div>তারিখ: {formatDate(order.created_at)}</div>
            <div>পেমেন্ট: <b className="uppercase">{order.payment_method}</b></div>
            {order.notes && <div>নোট: {order.notes}</div>}
          </div>
          <div className="mt-4 border-t pt-4">
            <OrderStatusForm orderId={order.id} initialStatus={order.status} />
          </div>
        </div>
      </div>

      <div className="card mt-6">
        <h3 className="font-semibold p-5 border-b">পণ্য সমূহ</h3>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-5 py-2 font-medium">পণ্য</th>
              <th className="px-5 py-2 font-medium text-right">দাম</th>
              <th className="px-5 py-2 font-medium text-right">পরিমাণ</th>
              <th className="px-5 py-2 font-medium text-right">মোট</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(items ?? []).map((it) => (
              <tr key={it.id}>
                <td className="px-5 py-3">{it.product_name}</td>
                <td className="px-5 py-3 text-right">{formatBDT(it.unit_price)}</td>
                <td className="px-5 py-3 text-right">{it.quantity}</td>
                <td className="px-5 py-3 text-right font-medium">
                  {formatBDT(it.unit_price * it.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t bg-gray-50">
            <tr>
              <td colSpan={3} className="px-5 py-3 text-right font-semibold">
                মোট
              </td>
              <td className="px-5 py-3 text-right font-bold text-brand-600">
                {formatBDT(order.total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
