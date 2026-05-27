import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      <div className="container-x py-10 grid gap-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-pink-500 text-white font-bold">
              G
            </div>
            <span className="font-bold">GenZ Shop</span>
          </div>
          <p className="text-sm text-gray-600">
            বাংলাদেশের তরুণ প্রজন্মের পছন্দের অনলাইন শপ। সেরা পণ্য, সেরা দাম, ফ্রি ডেলিভারি।
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">শপ</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link href="/products">সব পণ্য</Link></li>
            <li><Link href="/products?category=electronics">ইলেকট্রনিক্স</Link></li>
            <li><Link href="/products?category=fashion">ফ্যাশন</Link></li>
            <li><Link href="/products?category=beauty">বিউটি</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">সাহায্য</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>FAQ</li>
            <li>রিটার্ন পলিসি</li>
            <li>শিপিং তথ্য</li>
            <li>যোগাযোগ</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">পেমেন্ট</h4>
          <p className="text-sm text-gray-600">বিকাশ • নগদ • রকেট • ক্যাশ অন ডেলিভারি • কার্ড</p>
        </div>
      </div>
      <div className="border-t border-gray-200 py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} GenZ Shop. সকল অধিকার সংরক্ষিত।
      </div>
    </footer>
  );
}
