import Link from "next/link";
import Image from "next/image";
import { HeroBanner } from "@/components/shop/HeroBanner";
import { ProductCard } from "@/components/shop/ProductCard";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = createClient();

  const [{ data: featured }, { data: categories }, { data: latest }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, slug, price, discount_price, image_url, stock")
      .eq("is_active", true)
      .eq("is_featured", true)
      .limit(8),
    supabase.from("categories").select("id, name, slug, image_url").limit(6),
    supabase
      .from("products")
      .select("id, name, slug, price, discount_price, image_url, stock")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  return (
    <div className="pb-12">
      <HeroBanner />

      {/* Categories */}
      <section className="container-x mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">ক্যাটাগরি অনুযায়ী শপ</h2>
          <Link href="/products" className="text-sm text-brand-600 hover:underline">
            সব দেখুন →
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {(categories ?? []).map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="card group overflow-hidden text-center hover:shadow-md transition"
            >
              <div className="relative aspect-square w-full bg-gray-100">
                {c.image_url && (
                  <Image
                    src={c.image_url}
                    alt={c.name}
                    fill
                    sizes="(max-width: 640px) 33vw, 16vw"
                    className="object-cover group-hover:scale-105 transition"
                  />
                )}
              </div>
              <div className="p-2 text-xs font-medium">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container-x mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">🔥 ফিচার্ড পণ্য</h2>
          <Link href="/products?featured=1" className="text-sm text-brand-600 hover:underline">
            সব দেখুন →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {(featured ?? []).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Latest */}
      <section className="container-x mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">✨ নতুন পণ্য</h2>
          <Link href="/products" className="text-sm text-brand-600 hover:underline">
            সব দেখুন →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {(latest ?? []).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
