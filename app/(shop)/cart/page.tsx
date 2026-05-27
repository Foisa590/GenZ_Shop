import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/utils";
import { CartActions } from "./CartActions";

export default async function CartPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/cart");

  const { data: items } = await supabase
    .from("cart_items")
    .select(
      "id, quantity, product:products(id, name, slug, price, discount_price, image_url, stock)"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const rows = (items ?? []).map((it: any) => {
    const p = it.product;
    const price = p.discount_price ?? p.price;
    return { ...it, unit_price: price, line_total: price * it.quantity, product: p };
  });

  const subtotal = rows.reduce((s, r) => s + r.line_total, 0);
  const shipping = subtotal > 0 ? 0 : 0; // free
  const total = subtotal + shipping;

  return (
    <div className="container-x py-8">
      <h1 className="text-2xl font-bold mb-6">আপনার কার্ট</h1>

      {rows.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-gray-600">কার্ট খালি।</p>
          <Link href="/products" className="btn-primary mt-4">শপিং শুরু করুন</Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 card divide-y">
            {rows.map((r) => (
              <div key={r.id} className="flex gap-4 p-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  {r.product.image_url && (
                    <Image
                      src={r.product.image_url}
                      alt={r.product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex-1">
                  <Link
                    href={`/products/${r.product.slug}`}
                    className="font-medium line-clamp-2 hover:text-brand-600"
                  >
                    {r.product.name}
                  </Link>
                  <div className="text-sm text-gray-500">
                    {formatBDT(r.unit_price)} × {r.quantity}
                  </div>
                  <CartActions itemId={r.id} quantity={r.quantity} />
                </div>
                <div className="text-right font-semibold">
                  {formatBDT(r.line_total)}
                </div>
              </div>
            ))}
          </div>

          <div className="card p-5 h-fit">
            <h3 className="font-semibold mb-3">অর্ডার সারাংশ</h3>
            <div className="flex justify-between text-sm py-1">
              <span>সাবটোটাল</span>
              <span>{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm py-1">
              <span>শিপিং</span>
              <span className="text-green-600">ফ্রি</span>
            </div>
            <div className="border-t my-3" />
            <div className="flex justify-between font-bold">
              <span>মোট</span>
              <span className="text-brand-600">{formatBDT(total)}</span>
            </div>
            <Link href="/checkout" className="btn-primary mt-4 w-full">
              চেকআউট করুন
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
