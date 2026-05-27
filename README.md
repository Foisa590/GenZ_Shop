# 🛍️ GenZ Shop

Bangladesh-er jonno banano modern, full-stack e-commerce website. Flipkart / Daraz / Amazon ar moto features — sob free tier diye deploy korar moto.

**Tech:** Next.js 14 · TypeScript · Tailwind CSS · Supabase (DB + Auth) · Vercel

## ✨ Features

- 🎯 **Marquee animation** — sob page-er upore scrolling promo
- 🇧🇩 **Bangla font** (Hind Siliguri + Noto Sans Bengali)
- 🔐 **3 ways to login** — Google OAuth, Phone OTP, Email magic link
- 🛒 **Full shopping flow** — Cart, Checkout, Orders, Cash-on-Delivery
- 👨‍💼 **Admin panel** — Dashboard, Products, Categories, Orders, Users
- 📱 **Mobile responsive** — phone, tablet, desktop sob jaygay valo dekhabe
- 🔒 **Row Level Security** — Supabase RLS policies diye protected
- ⚡ **Server Components** — fast, SEO friendly
- 💸 **100% free hosting** — Supabase free tier + Vercel hobby plan

## 🚀 Quick Start

### 1. Supabase setup (free)

1. Go to [supabase.com](https://supabase.com) → "New project" (free tier)
2. Wait 2 min for project to be ready
3. Open **SQL Editor** → paste content of [`supabase/migrations/0001_initial.sql`](./supabase/migrations/0001_initial.sql) → Run
4. Go to **Project Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret)

### 2. Enable auth providers

In Supabase Dashboard → **Authentication → Providers**:

- **Email** — already on by default ✓
- **Phone** — turn on, choose **Twilio** (or **MessageBird** / **Vonage**) and add credentials. For dev test, you can use Twilio's free trial.
- **Google** — turn on, add Google OAuth Client ID & Secret. Get from [console.cloud.google.com](https://console.cloud.google.com):
  1. Create OAuth 2.0 Client ID (Web application)
  2. Authorized redirect URI: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`

In **Authentication → URL Configuration**:
- Site URL: `http://localhost:3000` (dev) or your Vercel URL (prod)
- Redirect URLs: add both `http://localhost:3000/auth/callback` and `https://your-app.vercel.app/auth/callback`

### 3. Run locally

```bash
npm install
cp .env.example .env.local
# fill in your Supabase credentials in .env.local

npm run dev
```

Open http://localhost:3000

### 4. Make yourself admin

After signing up once via the app:

```sql
-- Run in Supabase SQL Editor
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'your@email.com');
```

Then visit `/admin` — admin panel khulbe.

## ☁️ Deploy to Vercel (free)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → "New Project" → import your repo
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` = `https://your-app.vercel.app`
4. Click **Deploy** — done!

Don't forget to update Supabase **Site URL** and **Redirect URLs** to your Vercel URL.

### Alternate: Railway

Same as Vercel — `railway up` ba GitHub connect kore deploy. Free `$5/month` credit deoa hoy.

## 📁 Project Structure

```
app/
├── (shop)/              # Public + customer pages
│   ├── page.tsx         # Home
│   ├── products/        # Listing + detail
│   ├── cart/            # Shopping cart
│   ├── checkout/        # Place order
│   ├── orders/          # Order history + detail
│   └── account/         # Profile
├── (auth)/login/        # Login page (Google/Phone/Email)
├── auth/
│   ├── callback/        # OAuth callback
│   └── signout/         # Logout
└── admin/               # Admin panel (RBAC protected)
    ├── page.tsx         # Dashboard
    ├── products/        # CRUD
    ├── categories/      # CRUD
    ├── orders/          # Manage orders
    └── users/           # User list

components/
├── shop/                # Header, Footer, Marquee, ProductCard, HeroBanner
└── admin/               # AdminSidebar

lib/supabase/            # Browser, server, middleware clients
supabase/migrations/     # SQL schema + RLS + seed data
middleware.ts            # Auth + admin route protection
```

## 🗄️ Database Schema

| Table | Description |
|---|---|
| `profiles` | User profile, extends `auth.users`, has `role` field |
| `categories` | Product categories |
| `products` | Products with price, discount, stock, image |
| `cart_items` | Per-user shopping cart |
| `orders` | Orders with status, shipping, payment method |
| `order_items` | Line items per order |

All tables protected by **Row Level Security** policies — customers can only see their own data, admins can see everything.

## 🎨 Customization

- **Colors:** edit `tailwind.config.ts` → `theme.extend.colors.brand`
- **Marquee messages:** edit `components/shop/Marquee.tsx`
- **Bangla font:** already configured (`Hind Siliguri` + `Noto Sans Bengali`)
- **Currency:** `lib/utils.ts` → `formatBDT()`

## 📜 License

MIT
