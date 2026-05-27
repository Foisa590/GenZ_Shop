import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatBDT, formatDate } from "@/lib/utils";

const statusLabel: Record<string, string> = {
  pending: "অপেক্ষমাণ",
  confirmed: "নিশ্চিত",
  shipped: "পাঠানো হয়েছে",
  delivered: "ডেলিভারি হয়েছে",
  cancelled: "বাতিল",
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { success?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!order) notFound();

  const { data: items } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", order.id);

  return (
    <div className="container-x py-8 max-w-3xl">
      {searchParams.success && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
          <CheckCircle2 className="h-6 w-6" />
          <div>
            <div className="font-semibold">অর্ডার সফলভাবে দেওয়া হয়েছে! 🎉</div>
            <div className="text-sm">আমরা শিগগিরই যোগাযোগ করব।</div>
          </div>
        </div>
      )}

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">অর্ডার বিস্তারিত</h1>
          <p className="text-sm text-gray-500 font-mono">#{order.id}</p>
        </div>
        <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700">
          {statusLabel[order.status] || order.status}
        </span>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-semibold mb-3">শিপিং ঠিকানা</h3>
          <div className="text-sm space-y-1 text-gray-700">
            <div className="font-medium">{order.shipping_name}</div>
            <div>{order.shipping_phone}</div>
            <div>{order.shipping_address}</div>
            <div>{order.shipping_city}</div>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold mb-3">পেমেন্ট</h3>
          <div className="text-sm space-y-1 text-gray-700">
            <div>মাধ্যম: <b>{order.payment_method.toUpperCase()}</b></div>
            <div>তারিখ: {formatDate(order.created_at)}</div>
            {order.notes && <div>নোট: {order.notes}</div>}
          </div>
        </div>
      </div>

      <div className="card mt-6">
        <h3 className="font-semibold p-5 border-b">পণ্য সমূহ</h3>
        <div className="divide-y">
          {(items ?? []).map((it) => (
            <div key={it.id} className="flex justify-between p-4 text-sm">
              <span>
                {it.product_name} × {it.quantity}
              </span>
              <span className="font-medium">
                {formatBDT(it.unit_price * it.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="flex justify-between border-t p-5 font-bold">
          <span>মোট</span>
          <span className="text-brand-600">{formatBDT(order.total)}</span>
        </div>
      </div>

      <div className="mt-6">
        <Link href="/orders" className="text-sm text-brand-600 hover:underline">
          ← সব অর্ডার দেখুন
        </Link>
      </div>
    </div>
  );
}
