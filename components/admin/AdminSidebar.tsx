"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tags,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "পণ্য", icon: Package },
  { href: "/admin/categories", label: "ক্যাটাগরি", icon: Tags },
  { href: "/admin/orders", label: "অর্ডার", icon: ShoppingCart },
  { href: "/admin/users", label: "ইউজার", icon: Users },
];

export function AdminSidebar() {
  const path = usePathname();
  return (
    <aside className="w-60 shrink-0 border-r border-gray-200 bg-white p-3">
      <div className="px-2 py-3 mb-2">
        <Link href="/" className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-pink-500 text-white font-bold">
            G
          </div>
          <span className="font-bold">Admin</span>
        </Link>
      </div>
      <nav className="space-y-1">
        {links.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? path === href : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                active
                  ? "bg-brand-50 text-brand-700 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-6 border-t pt-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
        >
          <Home className="h-4 w-4" /> শপে ফিরে যান
        </Link>
        <form action="/auth/signout" method="post">
          <button className="mt-1 w-full text-left rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">
            লগআউট
          </button>
        </form>
      </div>
    </aside>
  );
}
