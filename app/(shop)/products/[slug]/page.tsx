import Image from "next/image";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/utils";
import { AddToCartButton } from "./AddToCartButton";

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const supabase = createClient();
  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("slug", params.slug)
    .eq("is_active", true)
    .single();

  if (!product) notFound();

  const hasDiscount =
    product.discount_price != null && product.discount_price < product.price;
  const finalPrice = hasDiscount ? product.discount_price : product.price;

  return (
    <div className="container-x py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gray-100">
          {product.image_url && (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{product.name}</h1>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-brand-600">
              {formatBDT(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-gray-400 line-through">
                {formatBDT(product.price)}
              </span>
            )}
          </div>
          <div className="mt-2 text-sm">
            {product.stock > 0 ? (
              <span className="text-green-600">
                ✅ স্টকে আছে ({product.stock} টি)
              </span>
            ) : (
              <span className="text-red-600">❌ স্টক নেই</span>
            )}
          </div>
          <p className="mt-6 text-gray-700 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>

          <div className="mt-6">
            <AddToCartButton productId={product.id} disabled={product.stock === 0} />
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="card p-3">🚚 ফ্রি ডেলিভারি</div>
            <div className="card p-3">💳 COD সুবিধা</div>
            <div className="card p-3">↩️ ৭ দিন রিটার্ন</div>
          </div>
        </div>
      </div>
    </div>
  );
}
