"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Phone, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Tab = "email" | "phone";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  const [tab, setTab] = useState<Tab>("email");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Email
  const [email, setEmail] = useState("");
  // Phone
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  const supabase = createClient();

  async function loginGoogle() {
    setErr(null);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  }

  async function sendEmailMagic(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setLoading(true);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setLoading(false);
    if (error) setErr(error.message);
    else setMsg("✉️ ইমেইল চেক করুন — লগইন লিংক পাঠানো হয়েছে");
  }

  async function sendPhoneOtp(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setLoading(true);
    let formatted = phone.trim();
    if (!formatted.startsWith("+")) {
      // Default to Bangladesh code
      formatted = "+88" + formatted.replace(/^0+/, "");
    }
    const { error } = await supabase.auth.signInWithOtp({ phone: formatted });
    setLoading(false);
    if (error) setErr(error.message);
    else {
      setOtpSent(true);
      setMsg("📱 OTP পাঠানো হয়েছে আপনার ফোনে");
    }
  }

  async function verifyPhoneOtp(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    let formatted = phone.trim();
    if (!formatted.startsWith("+")) {
      formatted = "+88" + formatted.replace(/^0+/, "");
    }
    const { error } = await supabase.auth.verifyOtp({
      phone: formatted,
      token: otp,
      type: "sms",
    });
    setLoading(false);
    if (error) {
      setErr(error.message);
    } else {
      router.replace(next);
      router.refresh();
    }
  }

  return (
    <div className="mt-6">
      {/* Google */}
      <button
        type="button"
        onClick={loginGoogle}
        className="btn-outline w-full"
        disabled={loading}
      >
        <GoogleIcon /> Google দিয়ে কন্টিনিউ
      </button>

      <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
        <div className="h-px flex-1 bg-gray-200" />
        অথবা
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 rounded-lg bg-gray-100 p-1 text-sm">
        <button
          onClick={() => {
            setTab("email");
            setErr(null);
            setMsg(null);
          }}
          className={`rounded-md py-1.5 inline-flex items-center justify-center gap-1.5 ${
            tab === "email" ? "bg-white shadow font-medium" : "text-gray-600"
          }`}
        >
          <Mail className="h-4 w-4" /> ইমেইল
        </button>
        <button
          onClick={() => {
            setTab("phone");
            setErr(null);
            setMsg(null);
          }}
          className={`rounded-md py-1.5 inline-flex items-center justify-center gap-1.5 ${
            tab === "phone" ? "bg-white shadow font-medium" : "text-gray-600"
          }`}
        >
          <Phone className="h-4 w-4" /> ফোন
        </button>
      </div>

      <div className="mt-5">
        {tab === "email" && (
          <form onSubmit={sendEmailMagic} className="space-y-3">
            <div>
              <label className="label">ইমেইল</label>
              <input
                type="email"
                required
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "লগইন লিংক পাঠান"}
            </button>
          </form>
        )}

        {tab === "phone" && !otpSent && (
          <form onSubmit={sendPhoneOtp} className="space-y-3">
            <div>
              <label className="label">মোবাইল নাম্বার</label>
              <input
                type="tel"
                required
                className="input"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <p className="mt-1 text-xs text-gray-500">
                বাংলাদেশের নাম্বারের জন্য +88 অটো যোগ হবে
              </p>
            </div>
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "OTP পাঠান"}
            </button>
          </form>
        )}

        {tab === "phone" && otpSent && (
          <form onSubmit={verifyPhoneOtp} className="space-y-3">
            <div>
              <label className="label">৬-সংখ্যার OTP</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                className="input tracking-[0.5em] text-center text-lg"
                placeholder="••••••"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              />
            </div>
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "যাচাই করুন"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtp("");
                setMsg(null);
              }}
              className="w-full text-center text-xs text-gray-500 hover:underline"
            >
              ← নাম্বার বদলান
            </button>
          </form>
        )}
      </div>

      {msg && (
        <div className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {msg}
        </div>
      )}
      {err && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</div>
      )}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.75h3.57c2.08-1.92 3.28-4.74 3.28-8.07z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.75c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.12A6.6 6.6 0 0 1 5.5 12c0-.74.13-1.45.34-2.12V7.04H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.96l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.07.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.04l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}
