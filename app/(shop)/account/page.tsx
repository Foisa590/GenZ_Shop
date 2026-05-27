import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="container-x py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">আমার প্রোফাইল</h1>

      <div className="card p-6 space-y-3">
        <Row label="নাম" value={profile?.full_name || "—"} />
        <Row label="ইমেইল" value={user.email || "—"} />
        <Row label="ফোন" value={profile?.phone || user.phone || "—"} />
        <Row label="রোল" value={profile?.role || "customer"} />
        <Row
          label="যোগদানের তারিখ"
          value={new Date(user.created_at).toLocaleDateString("bn-BD")}
        />

        <form action="/auth/signout" method="post" className="pt-4">
          <button className="btn-outline w-full text-red-600 border-red-200 hover:bg-red-50">
            লগআউট
          </button>
        </form>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b py-2 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
