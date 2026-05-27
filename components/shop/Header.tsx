import Link from "next/link";
import { ShoppingBag, User, Search, LayoutDashboard } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export async function Header() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  let cartCount = 0;
  if (user) {
    const [{ data: profile }, { count }] = await Promise.all([
      supabase.from("profiles").select("role").eq("id", user.id).single(),
      supabase
        .from("cart_items")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
    ]);
    isAdmin = profile?.role === "admin";
    cartCount = count ?? 0;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-pink-500 text-white font-bold">
            G
          </div>
          <span className="text-lg font-bold tracking-tight">
            GenZ <span className="text-brand-600">Shop</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-5 text-sm text-gray-700 ml-4">
          <Link href="/" className="hover:text-brand-600">হোম</Link>
          <Link href="/products" className="hover:text-brand-600">সব পণ্য</Link>
          <Link href="/orders" className="hover:text-brand-600">অর্ডার</Link>
        </nav>

        <form action="/products" className="hidden md:flex flex-1 max-w-xl mx-auto">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              name="q"
              placeholder="পণ্য খুঁজুন..."
              className="input pl-9"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2">
          {isAdmin && (
            <Link href="/admin" className="btn-outline" title="Admin">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">অ্যাডমিন</span>
            </Link>
          )}

          <Link href="/cart" className="btn-outline relative" title="Cart">
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">কার্ট</span>
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <Link href="/account" className="btn-outline">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">প্রোফাইল</span>
            </Link>
          ) : (
            <Link href="/login" className="btn-primary">
              <User className="h-4 w-4" />
              লগইন
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
