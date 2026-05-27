"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Item = {
  product_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
};

export function CheckoutForm({
  items,
  total,
  defaultName,
  defaultPhone,
}: {
  items: Item[];
  total: number;
  defaultName: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState({
    shipping_name: defaultName,
    shipping_phone: defaultPhone,
    shipping_address: "",
    shipping_city: "",
    payment_method: "cod",
    notes: "",
  });

  function up<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setErr("দয়া করে লগইন করুন");
      setLoading(false);
      return;
    }

    // 1. create order
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        total,
        ...form,
      })
      .select()
      .single();

    if (orderErr || !order) {
      setErr(orderErr?.message || "অর্ডার তৈরিতে সমস্যা হয়েছে");
      setLoading(false);
      return;
    }

    // 2. insert order items
    const { error: itemsErr } = await supabase.from("order_items").insert(
      items.map((it) => ({
        order_id: order.id,
        product_id: it.product_id,
        product_name: it.product_name,
        unit_price: it.unit_price,
        quantity: it.quantity,
      }))
    );
    if (itemsErr) {
      setErr(itemsErr.message);
      setLoading(false);
      return;
    }

    // 3. clear cart
    await supabase.from("cart_items").delete().eq("user_id", user.id);

    router.push(`/orders/${order.id}?success=1`);
  }

  return (
    <form onSubmit={submit} className="card p-6 space-y-4">
      <h3 className="font-semibold">শিপিং তথ্য</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">পূর্ণ নাম *</label>
          <input
            required
            className="input"
            value={form.shipping_name}
            onChange={(e) => up("shipping_name", e.target.value)}
          />
        </div>
        <div>
          <label className="label">মোবাইল নাম্বার *</label>
          <input
            required
            className="input"
            placeholder="01XXXXXXXXX"
            value={form.shipping_phone}
            onChange={(e) => up("shipping_phone", e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label">ঠিকানা *</label>
          <textarea
            required
            rows={2}
            className="input"
            placeholder="বাসা/রোড/এলাকা"
            value={form.shipping_address}
            onChange={(e) => up("shipping_address", e.target.value)}
          />
        </div>
        <div>
          <label className="label">জেলা/শহর *</label>
          <input
            required
            className="input"
            placeholder="ঢাকা"
            value={form.shipping_city}
            onChange={(e) => up("shipping_city", e.target.value)}
          />
        </div>
        <div>
          <label className="label">পেমেন্ট মাধ্যম *</label>
          <select
            className="input"
            value={form.payment_method}
            onChange={(e) => up("payment_method", e.target.value)}
          >
            <option value="cod">ক্যাশ অন ডেলিভারি</option>
            <option value="bkash">বিকাশ</option>
            <option value="nagad">নগদ</option>
            <option value="card">কার্ড</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label">নোট (ঐচ্ছিক)</label>
          <textarea
            rows={2}
            className="input"
            placeholder="ডেলিভারি সম্পর্কিত বিশেষ নির্দেশনা"
            value={form.notes}
            onChange={(e) => up("notes", e.target.value)}
          />
        </div>
      </div>

      {err && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</div>
      )}

      <button className="btn-primary w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "অর্ডার নিশ্চিত করুন"}
      </button>
    </form>
  );
}
