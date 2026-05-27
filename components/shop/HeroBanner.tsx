import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HeroBanner() {
  return (
    <section className="container-x mt-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-pink-500 to-orange-400 px-6 py-12 sm:px-12 sm:py-20 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur">
            🇧🇩 বাংলাদেশের সেরা অনলাইন শপ
          </p>
          <h1 className="text-3xl font-bold leading-tight sm:text-5xl">
            স্টাইল • টেক • লাইফস্টাইল
            <br />
            <span className="text-yellow-200">সব এক জায়গায়</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm sm:text-base text-white/90">
            ৫০% পর্যন্ত ছাড়, ফ্রি হোম ডেলিভারি এবং ক্যাশ অন ডেলিভারি সুবিধা।
            এখনই শপিং শুরু করুন!
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-yellow-50"
            >
              এখনই শপিং করুন <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/products?featured=1"
              className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-semibold backdrop-blur hover:bg-white/20"
            >
              ফিচার্ড পণ্য
            </Link>
          </div>
        </div>
        <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-12 -left-10 h-72 w-72 rounded-full bg-yellow-200/20 blur-3xl" />
      </div>
    </section>
  );
}
