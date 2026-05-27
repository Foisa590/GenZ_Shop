import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

export const metadata = {
  title: "লগইন — GenZ Shop",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-pink-50 py-10">
      <div className="container-x max-w-md">
        <Link href="/" className="mb-8 inline-flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-pink-500 text-white font-bold">
            G
          </div>
          <span className="text-xl font-bold">
            GenZ <span className="text-brand-600">Shop</span>
          </span>
        </Link>

        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-bold">স্বাগতম 👋</h1>
          <p className="mt-1 text-sm text-gray-600">
            ইমেইল, ফোন বা গুগল দিয়ে লগইন করুন
          </p>

          <Suspense fallback={<div className="mt-6 text-sm">লোড হচ্ছে...</div>}>
            <LoginForm />
          </Suspense>
        </div>

        <p className="mt-4 text-center text-xs text-gray-500">
          লগইন করার মানে আপনি আমাদের শর্তাবলী মেনে নিচ্ছেন।
        </p>
      </div>
    </div>
  );
}
