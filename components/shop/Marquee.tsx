import { Sparkles } from "lucide-react";

const messages = [
  "🎉 GenZ Shop-e shagotom! সব পণ্যে ফ্রি হোম ডেলিভারি",
  "🔥 মেগা সেল চলছে — ৫০% পর্যন্ত ছাড়",
  "📱 মোবাইল, ফ্যাশন, লাইফস্টাইল — সবকিছু এক জায়গায়",
  "🚚 সারা বাংলাদেশে ক্যাশ অন ডেলিভারি",
  "💳 বিকাশ / নগদ / কার্ড — যেকোনো মাধ্যমে পেমেন্ট",
];

export function Marquee() {
  // duplicate the strip so the loop is seamless
  const strip = (
    <div className="flex shrink-0 items-center gap-12 px-6">
      {messages.map((m, i) => (
        <span key={i} className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="h-4 w-4" />
          {m}
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-r from-brand-600 via-pink-500 to-orange-500 py-2 text-white">
      <div className="flex w-max animate-marquee">
        {strip}
        {strip}
      </div>
    </div>
  );
}
