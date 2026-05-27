import { ProductCard } from "@/components/shop/ProductCard";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 30;

type SearchParams = {
  q?: string;
  category?: string;
  featured?: string;
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = createClient();

  let query = supabase
    .from("products")
    .select("id, name, slug, price, discount_price, image_url, stock, category_id")
    .eq("is_active", true);

  if (searchParams.q) {
    query = query.ilike("name", `%${searchParams.q}%`);
  }
  if (searchParams.featured === "1") {
    query = query.eq("is_featured", true);
  }
  if (searchParams.category) {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", searchParams.category)
      .single();
    if (cat?.id) query = query.eq("category_id", cat.id);
  }

  const { data: products } = await query.order("created_at", { ascending: false });

  return (
    <div className="container-x py-8">
      <h1 className="text-2xl font-bold mb-1">সব পণ্য</h1>
      <p className="text-sm text-gray-500 mb-6">
        মোট {products?.length ?? 0} টি পণ্য পাওয়া গেছে
      </p>
      {products && products.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="card p-10 text-center text-gray-500">
          কোনো পণ্য পাওয়া যায়নি।
        </div>
      )}
    </div>
  );
}
