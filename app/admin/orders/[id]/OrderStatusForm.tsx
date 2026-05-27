"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const STATUSES = [
  { value: "pending", label: "অপেক্ষমাণ" },
  { value: "confirmed", label: "নিশ্চিত" },
  { value: "shipped", label: "পাঠানো হয়েছে" },
  { value: "delivered", label: "ডেলিভারি হয়েছে" },
  { value: "cancelled", label: "বাতিল" },
];

export function OrderStatusForm({
  orderId,
  initialStatus,
}: {
  orderId: string;
  initialStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function update() {
    setLoading(true);
    setSaved(false);
    const supabase = createClient();
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId);
    setLoading(false);
    if (error) {
      alert(error.message);
      return;
    }
    setSaved(true);
    router.refresh();
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div>
      <label className="label">স্ট্যাটাস আপডেট</label>
      <div className="flex gap-2">
        <select
          className="input"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <button onClick={update} disabled={loading} className="btn-primary">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "সেভ"}
        </button>
      </div>
      {saved && <p className="mt-2 text-xs text-green-600">✓ আপডেট হয়েছে</p>}
    </div>
  );
}
