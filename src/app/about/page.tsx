import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw, Star, ArrowRight, BookOpen } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Curated Quality",
    desc: "Every product is vetted for reliability, durability, and everyday value before it reaches our catalog.",
  },
  {
    icon: Truck,
    title: "Cash on Delivery",
    desc: "Shop with complete confidence—pay in cash only when your order arrives at your doorstep.",
  },
  {
    icon: RotateCcw,
    title: "7-Day Easy Returns",
    desc: "Changed your mind? Request a return directly from your order page within 7 days of delivery.",
  },
  {
    icon: Star,
    title: "Verified Reviews",
    desc: "Only customers who have received their orders can leave ratings and reviews, keeping feedback honest.",
  },
];

const BLOG_POSTS = [
  {
    tag: "Buying Guide",
    readTime: "4 min read",
    title: "How to Choose Everyday Electronics That Actually Last",
    excerpt:
      "From camera tripods to deep-tissue massage guns, learn what build materials, warranties, and specs matter most before you buy.",
  },
  {
    tag: "Behind the Brand",
    readTime: "3 min read",
    title: "Inside VENTRO: Building a Transparent Shopping Experience",
    excerpt:
      "Why we built real-time order tracking, verified-purchase-only reviews, and straightforward Cash on Delivery for modern shoppers.",
  },
  {
    tag: "Home & Kitchen",
    readTime: "5 min read",
    title: "5 Kitchen & Home Upgrades That Simplify Daily Routines",
    excerpt:
      "Discover how small, thoughtful upgrades—from electric stir-fry pans to ergonomic memory foam pillows—make a big difference.",
  },
];

export default function AboutPage() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "VENTRO";

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 md:py-16 space-y-16">
      {/* Hero / Brand Story */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 md:p-12 shadow-xs space-y-6">
        <span className="inline-block rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-slate-700">
          About {storeName}
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 max-w-3xl">
          Thoughtfully curated products, delivered with transparency and trust.
        </h1>
        <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-3xl">
          Welcome to {storeName}. We bring together electronics, fashion, kitchenware,
          and everyday essentials in one clean, reliable storefront. Our goal is simple:
          make online shopping effortless with honest product details, real-time order
          tracking, and convenient Cash on Delivery.
        </p>
        <div className="pt-2">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Explore Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      {/* VENTRO Journal / Blogs */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-slate-700" />
              The {storeName} Journal
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Stories, buying guides, and tips from our team.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">
                    {post.tag}
                  </span>
                  <span className="text-slate-400">{post.readTime}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 leading-snug">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:underline pt-2"
              >
                Shop related items <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
