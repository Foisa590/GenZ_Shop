import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/utils";
import { CheckoutForm } from "./CheckoutForm";

export default async function CheckoutPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/checkout");

  const [{ data: items }, { data: profile }] = await Promise.all([
    supabase
      .from("cart_items")
      .select(
        "id, quantity, product:products(id, name, price, discount_price)"
      )
      .eq("user_id", user.id),
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).single(),
  ]);

  const rows = (items ?? []).map((it: any) => {
    const price = it.product.discount_price ?? it.product.price;
    return {
      product_id: it.product.id,
      product_name: it.product.name,
      unit_price: price,
      quantity: it.quantity,
      line_total: price * it.quantity,
    };
  });

  if (rows.length === 0) redirect("/cart");

  const subtotal = rows.reduce((s, r) => s + r.line_total, 0);

  return (
    <div className="container-x py-8">
      <h1 className="text-2xl font-bold mb-6">চেকআউট</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CheckoutForm
            items={rows}
            total={subtotal}
            defaultName={profile?.full_name ?? ""}
            defaultPhone={profile?.phone ?? user.phone ?? ""}
          />
        </div>

        <div className="card p-5 h-fit">
          <h3 className="font-semibold mb-3">অর্ডার সারাংশ</h3>
          <div className="space-y-2 text-sm max-h-64 overflow-auto">
            {rows.map((r) => (
              <div key={r.product_id} className="flex justify-between">
                <span className="line-clamp-1 mr-2">
                  {r.product_name} × {r.quantity}
                </span>
                <span>{formatBDT(r.line_total)}</span>
              </div>
            ))}
          </div>
          <div className="border-t my-3" />
          <div className="flex justify-between text-sm py-1">
            <span>সাবটোটাল</span>
            <span>{formatBDT(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm py-1">
            <span>শিপিং</span>
            <span className="text-green-600">ফ্রি</span>
          </div>
          <div className="border-t my-2" />
          <div className="flex justify-between font-bold">
            <span>মোট</span>
            <span className="text-brand-600">{formatBDT(subtotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
