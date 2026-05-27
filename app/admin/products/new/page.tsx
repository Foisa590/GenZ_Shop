import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "../ProductForm";

export default async function NewProductPage() {
  const supabase = createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">নতুন পণ্য</h1>
      <ProductForm categories={categories ?? []} />
    </div>
  );
}
