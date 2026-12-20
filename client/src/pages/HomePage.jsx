import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  ChevronLeft,
  ChevronRight,
  Zap,
  Building2,
  Smartphone,
  Laptop,
  Shirt,
  Home,
  Sparkles,
  Dumbbell
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import ProductCard from '../components/ProductCard';

const BANNERS = [
  {
    badge: 'MEGA BLUE FRIDAY SALE',
    title: 'Upgrade Your Tech & Lifestyle',
    subtitle: 'Up to 40% off flagship smartphones, ANC headphones, and smart home essentials.',
    cta: 'Shop Deals Now',
    to: '/products?isDeal=true',
    gradient: 'from-[#2874F0] via-[#1D4ED8] to-[#0F172A]',
    accent: 'bg-[#FF9F00] text-slate-950',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900&q=80'
  },
  {
    badge: 'WHOLESALE MARKETPLACE',
    title: 'Direct Wholesale Stock for Retailers',
    subtitle: 'Bulk MOQ pricing, GST invoices, and OTP-verified warehouse dispatch.',
    cta: 'Explore Wholesale',
    to: '/products?listingType=wholesale',
    gradient: 'from-[#0F172A] via-[#1E3A8A] to-[#2874F0]',
    accent: 'bg-[#FB641B] text-white',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80'
  },
  {
    badge: 'NEW SEASON ARRIVALS',
    title: 'Fresh Fashion & Activewear',
    subtitle: 'Curated denim, running gear, and everyday essentials from verified sellers.',
    cta: 'Browse Fashion',
    to: '/products?category=Fashion',
    gradient: 'from-[#1D4ED8] via-[#2874F0] to-[#0284C7]',
    accent: 'bg-amber-400 text-slate-950',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80'
  }
];

const QUICK_CATS = [
  { name: 'Electronics', icon: Laptop, color: 'bg-blue-50 text-[#2874F0]' },
  { name: 'Mobiles', icon: Smartphone, color: 'bg-amber-50 text-amber-600' },
  { name: 'Fashion', icon: Shirt, color: 'bg-indigo-50 text-indigo-600' },
  { name: 'Home & Kitchen', icon: Home, color: 'bg-sky-50 text-sky-600' },
  { name: 'Beauty', icon: Sparkles, color: 'bg-orange-50 text-[#FB641B]' },
  { name: 'Sports', icon: Dumbbell, color: 'bg-emerald-50 text-emerald-600' }
];

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [deals, setDeals] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [wholesale, setWholesale] = useState([]);
  const [loading, setLoading] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(14250);

  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % BANNERS.length), 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const countdown = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 14250)), 1000);
    return () => clearInterval(countdown);
  }, []);

  useEffect(() => {
    Promise.all([
      apiRequest('/products?listingType=retail&isDeal=true'),
      apiRequest('/products?listingType=retail&sort=rating'),
      apiRequest('/products?listingType=wholesale')
    ])
      .then(([dealRes, featRes, wholeRes]) => {
        setDeals((dealRes.products || []).slice(0, 4));
        setFeatured((featRes.products || []).slice(0, 8));
        setWholesale((wholeRes.products || []).slice(0, 4));
      })
      .finally(() => setLoading(false));
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const currentBanner = BANNERS[slide];

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 space-y-8">
      <section className="relative overflow-hidden rounded-2xl shadow-lg">
        <div
          className={`bg-gradient-to-r ${currentBanner.gradient} text-white grid md:grid-cols-12 items-center min-h-[290px] sm:min-h-[340px]`}
        >
          <div className="md:col-span-7 px-14 py-8 sm:px-16 sm:py-11 z-10">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wider text-amber-300">
              {currentBanner.badge}
            </span>
            <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold leading-tight">
              {currentBanner.title}
            </h1>
            <p className="mt-3 max-w-lg text-sm sm:text-base text-blue-100">
              {currentBanner.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={currentBanner.to}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-md transition hover:scale-[1.02] ${currentBanner.accent}`}
              >
                {currentBanner.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 px-5 py-2.5 text-sm font-semibold text-white transition"
              >
                Explore All
              </Link>
            </div>
          </div>

          <div className="hidden md:block md:col-span-5 h-full relative">
            <img
              src={currentBanner.image}
              alt={currentBanner.title}
              className="h-[340px] w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1D4ED8]/80 via-transparent to-transparent" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSlide((s) => (s - 1 + BANNERS.length) % BANNERS.length)}
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 hover:bg-white p-2 text-slate-800 shadow-md cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setSlide((s) => (s + 1) % BANNERS.length)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 hover:bg-white p-2 text-slate-800 shadow-md cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
          {BANNERS.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSlide(i)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === slide ? 'w-6 bg-[#FF9F00]' : 'w-2 bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {QUICK_CATS.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="flex flex-col items-center justify-center rounded-xl bg-white p-4 border border-slate-200/80 hover:border-[#2874F0] hover:shadow-md transition text-center group"
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${cat.color} group-hover:scale-110 transition`}
              >
                <Icon className="h-6 w-6" />
              </div>
              <span className="mt-2.5 text-xs sm:text-sm font-semibold text-slate-800">
                {cat.name}
              </span>
            </Link>
          );
        })}
      </section>

      <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FB641B] text-white">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">Deals of the Day</h2>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                <Clock className="h-3.5 w-3.5" />
                Ends in {hrs}h : {mins}m : {secs}s
              </div>
            </div>
          </div>

          <Link
            to="/products?isDeal=true"
            className="inline-flex items-center gap-1 rounded-lg bg-[#2874F0] hover:bg-[#1A56DB] px-4 py-2 text-xs font-bold text-white transition"
          >
            View All Deals <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {deals.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Top Rated on ShopSphere
            </h2>
            <p className="text-xs text-slate-500">Verified buyer favorites across categories</p>
          </div>
          <Link
            to="/products?sort=rating"
            className="text-sm font-bold text-[#2874F0] hover:underline flex items-center gap-1"
          >
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featured.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-[#1D4ED8] p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
              <Building2 className="h-3.5 w-3.5" />
              WHOLESALE BULK DEALS
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
              Bulk Wholesale Lots for Retailers
            </h2>
            <p className="text-sm text-blue-200">
              Source inventory directly from verified distributors with MOQ discounts.
            </p>
          </div>
          <Link
            to="/products?listingType=wholesale"
            className="rounded-xl bg-[#FF9F00] hover:bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition"
          >
            Open B2B Catalog
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {wholesale.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
