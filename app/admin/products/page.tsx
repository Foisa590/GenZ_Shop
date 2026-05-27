import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const supabase = createClient();
  const { data: products } = await supabase
    .from("products")
    .select("id, name, slug, price, discount_price, stock, image_url, is_active, is_featured")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">পণ্য সমূহ</h1>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus className="h-4 w-4" /> নতুন পণ্য
        </Link>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">পণ্য</th>
              <th className="px-4 py-3 font-medium">দাম</th>
              <th className="px-4 py-3 font-medium">স্টক</th>
              <th className="px-4 py-3 font-medium">স্ট্যাটাস</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {(products ?? []).map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 overflow-hidden rounded bg-gray-100">
                      {p.image_url && (
                        <Image src={p.image_url} alt={p.name} fill sizes="40px" className="object-cover" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-gray-500 font-mono">{p.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold">
                    {formatBDT(p.discount_price ?? p.price)}
                  </div>
                  {p.discount_price && (
                    <div className="text-xs text-gray-400 line-through">
                      {formatBDT(p.price)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={p.stock === 0 ? "text-red-600" : "text-gray-700"}>
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      p.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {p.is_active ? "Active" : "Hidden"}
                  </span>
                  {p.is_featured && (
                    <span className="ml-1 rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">
                      ⭐
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="inline-flex items-center gap-1 text-sm text-brand-600 hover:underline"
                  >
                    <Pencil className="h-3.5 w-3.5" /> এডিট
                  </Link>
                </td>
              </tr>
            ))}
            {(!products || products.length === 0) && (
              <tr>
                <td colSpan={5} className="p-10 text-center text-gray-500">
                  কোনো পণ্য নেই। নতুন পণ্য যোগ করুন।
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
