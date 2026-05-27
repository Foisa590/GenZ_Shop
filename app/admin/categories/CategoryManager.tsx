"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
};

export function CategoryManager({ initial }: { initial: Category[] }) {
  const router = useRouter();
  const [items, setItems] = useState<Category[]>(initial);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    const supabase = createClient();
    const generatedSlug =
      slug.trim() ||
      name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");

    const { data, error } = await supabase
      .from("categories")
      .insert({ name, slug: generatedSlug, image_url: imageUrl || null })
      .select()
      .single();

    setLoading(false);
    if (error) {
      alert(error.message);
      return;
    }
    if (data) setItems((cur) => [...cur, data]);
    setName("");
    setSlug("");
    setImageUrl("");
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("ডিলিট করবেন?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      alert(error.message);
      return;
    }
    setItems((cur) => cur.filter((c) => c.id !== id));
    router.refresh();
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={add} className="card p-5 space-y-3 h-fit">
        <h3 className="font-semibold">নতুন ক্যাটাগরি</h3>
        <div>
          <label className="label">নাম *</label>
          <input
            required
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Slug</label>
          <input
            className="input font-mono"
            placeholder="auto"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
        </div>
        <div>
          <label className="label">ছবির URL</label>
          <input
            className="input"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>
        <button className="btn-primary" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          যোগ করুন
        </button>
      </form>

      <div className="card divide-y">
        {items.map((c) => (
          <div key={c.id} className="flex items-center justify-between p-4">
            <div>
              <div className="font-medium">{c.name}</div>
              <div className="text-xs text-gray-500 font-mono">{c.slug}</div>
            </div>
            <button
              onClick={() => remove(c.id)}
              className="text-red-600 hover:text-red-800"
              aria-label="delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <div className="p-10 text-center text-sm text-gray-500">কোনো ক্যাটাগরি নেই</div>
        )}
      </div>
    </div>
  );
}
