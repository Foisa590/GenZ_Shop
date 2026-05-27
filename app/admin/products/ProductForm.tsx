"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Category = { id: string; name: string };
type Product = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discount_price: number | null;
  stock: number;
  image_url: string;
  category_id: string | null;
  is_featured: boolean;
  is_active: boolean;
};

export function ProductForm({
  product,
  categories,
}: {
  product?: Product;
  categories: Category[];
}) {
  const router = useRouter();
  const isEdit = !!product?.id;
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState<Product>({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    price: product?.price ?? 0,
    discount_price: product?.discount_price ?? null,
    stock: product?.stock ?? 0,
    image_url: product?.image_url ?? "",
    category_id: product?.category_id ?? null,
    is_featured: product?.is_featured ?? false,
    is_active: product?.is_active ?? true,
  });

  function up<K extends keyof Product>(k: K, v: Product[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function autoSlug(name: string) {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 80);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const supabase = createClient();
    const payload = {
      ...form,
      slug: form.slug || autoSlug(form.name),
      discount_price: form.discount_price || null,
      category_id: form.category_id || null,
    };

    const { error } = isEdit
      ? await supabase.from("products").update(payload).eq("id", product!.id!)
      : await supabase.from("products").insert(payload);

    setLoading(false);
    if (error) {
      setErr(error.message);
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  async function remove() {
    if (!isEdit || !product?.id) return;
    if (!confirm("আপনি কি নিশ্চিত? এই পণ্যটি ডিলিট হবে।")) return;
    const supabase = createClient();
    const { error } = await supabase.from("products").delete().eq("id", product.id);
    if (error) {
      setErr(error.message);
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="card p-6 space-y-4 max-w-3xl">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="label">নাম *</label>
          <input
            required
            className="input"
            value={form.name}
            onChange={(e) => up("name", e.target.value)}
          />
        </div>
        <div>
          <label className="label">Slug</label>
          <input
            className="input font-mono"
            placeholder="auto"
            value={form.slug}
            onChange={(e) => up("slug", e.target.value)}
          />
        </div>
        <div>
          <label className="label">ক্যাটাগরি</label>
          <select
            className="input"
            value={form.category_id ?? ""}
            onChange={(e) => up("category_id", e.target.value || null)}
          >
            <option value="">— নেই —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">দাম (BDT) *</label>
          <input
            type="number"
            required
            min={0}
            className="input"
            value={form.price}
            onChange={(e) => up("price", Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label">ডিসকাউন্ট দাম</label>
          <input
            type="number"
            min={0}
            className="input"
            value={form.discount_price ?? ""}
            onChange={(e) =>
              up("discount_price", e.target.value ? Number(e.target.value) : null)
            }
          />
        </div>
        <div>
          <label className="label">স্টক *</label>
          <input
            type="number"
            required
            min={0}
            className="input"
            value={form.stock}
            onChange={(e) => up("stock", Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label">ছবির URL</label>
          <input
            className="input"
            placeholder="https://..."
            value={form.image_url}
            onChange={(e) => up("image_url", e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label">বিবরণ</label>
          <textarea
            rows={4}
            className="input"
            value={form.description}
            onChange={(e) => up("description", e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            id="active"
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => up("is_active", e.target.checked)}
          />
          <label htmlFor="active" className="text-sm">Active</label>
        </div>
        <div className="flex items-center gap-2">
          <input
            id="featured"
            type="checkbox"
            checked={form.is_featured}
            onChange={(e) => up("is_featured", e.target.checked)}
          />
          <label htmlFor="featured" className="text-sm">Featured ⭐</label>
        </div>
      </div>

      {err && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button className="btn-primary" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : isEdit ? "আপডেট করুন" : "তৈরি করুন"}
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={remove}
            className="btn-outline text-red-600 border-red-200 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" /> ডিলিট
          </button>
        )}
      </div>
    </form>
  );
}
