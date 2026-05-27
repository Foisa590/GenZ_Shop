"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function CartActions({
  itemId,
  quantity,
}: {
  itemId: string;
  quantity: number;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [qty, setQty] = useState(quantity);

  async function update(newQty: number) {
    if (newQty < 1) return remove();
    setQty(newQty);
    const supabase = createClient();
    await supabase.from("cart_items").update({ quantity: newQty }).eq("id", itemId);
    start(() => router.refresh());
  }

  async function remove() {
    const supabase = createClient();
    await supabase.from("cart_items").delete().eq("id", itemId);
    start(() => router.refresh());
  }

  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="inline-flex items-center rounded-lg border border-gray-300">
        <button
          onClick={() => update(qty - 1)}
          disabled={pending}
          className="p-1.5 hover:bg-gray-50 disabled:opacity-50"
          aria-label="decrease"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-8 text-center text-sm">{qty}</span>
        <button
          onClick={() => update(qty + 1)}
          disabled={pending}
          className="p-1.5 hover:bg-gray-50 disabled:opacity-50"
          aria-label="increase"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <button
        onClick={remove}
        disabled={pending}
        className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
      >
        <Trash2 className="h-3.5 w-3.5" /> বাদ দিন
      </button>
    </div>
  );
}
