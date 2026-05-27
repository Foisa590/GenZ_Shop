import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "../ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", params.id).single(),
    supabase.from("categories").select("id, name").order("name"),
  ]);
  if (!product) notFound();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">পণ্য এডিট: {product.name}</h1>
      <ProductForm product={product} categories={categories ?? []} />
    </div>
  );
}
