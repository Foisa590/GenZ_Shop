import { createClient } from "@/lib/supabase/server";
import { CategoryManager } from "./CategoryManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const supabase = createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("created_at");

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">ক্যাটাগরি</h1>
      <CategoryManager initial={categories ?? []} />
    </div>
  );
}
