import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  Package,
  MapPin,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  UserCircle2,
  Building2
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { apiRequest, formatINR } from '../utils/api';

const CATEGORIES = [
  'All',
  'Electronics',
  'Mobiles',
  'Fashion',
  'Home & Kitchen',
  'Appliances',
  'Beauty',
  'Sports'
];

export default function Navbar() {
  const { user, logout, setAuthModalOpen } = useAuth();
  const { cartCount, wishlist } = useCart();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest(`/products?q=${encodeURIComponent(trimmed)}`)
        .then((data) => setSuggestions((data.products || []).slice(0, 5)))
        .catch(() => setSuggestions([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setShowDropdown(false);
    navigate(`/products?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="sticky top-0 z-40 shadow-md">
      <div className="bg-[#2874F0] text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <Logo className="h-9 w-9 shadow-sm group-hover:scale-105 transition" />
            <div className="leading-none">
              <span className="text-xl font-extrabold tracking-tight">ShopSphere</span>
              <span className="block text-[10px] font-semibold italic text-amber-300">
                Smart Supply &amp; Retail
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1.5 rounded-lg bg-blue-700/50 px-2.5 py-1.5 text-xs text-blue-100 shrink-0">
            <MapPin className="h-3.5 w-3.5 text-amber-300" />
            <div>
              <div className="text-[10px] text-blue-200 leading-none">Deliver to</div>
              <div className="font-semibold text-white leading-tight">
                {user?.address?.city || 'Bengaluru'} {user?.address?.pincode || '560038'}
              </div>
            </div>
          </div>

          <div className="relative flex-1 max-w-2xl">
            <form onSubmit={handleSearchSubmit} className="flex">
              <input
                type="text"
                value={query}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder="Search for products, brands, wholesale lots and more..."
                className="w-full rounded-l-lg bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center justify-center rounded-r-lg bg-[#FF9F00] hover:bg-amber-400 px-4 text-slate-950 font-bold transition cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            {showDropdown && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 rounded-xl bg-white shadow-xl border border-slate-200 overflow-hidden z-50">
                {suggestions.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onMouseDown={() => {
                      setShowDropdown(false);
                      navigate(`/product/${item._id}`);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-blue-50 transition border-b border-slate-100 last:border-0 cursor-pointer"
                  >
                    <img
                      src={item.images?.[0]}
                      alt={item.title}
                      className="h-9 w-9 rounded object-cover border border-slate-200"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="truncate text-sm font-medium text-slate-800">{item.title}</div>
                      <div className="text-xs text-slate-500">
                        {item.brand} · {item.category}
                      </div>
                    </div>
                    <div className="text-xs font-bold text-[#2874F0]">{formatINR(item.price)}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1.5 text-sm font-semibold transition cursor-pointer"
                >
                  <UserCircle2 className="h-4 w-4 text-amber-300" />
                  <span className="hidden sm:inline max-w-[110px] truncate">{user.name}</span>
                  <span className="rounded bg-[#FF9F00] px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-slate-950">
                    {user.role}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 mt-1.5 w-56 rounded-xl bg-white py-2 text-slate-800 shadow-xl border border-slate-200 z-50"
                  >
                    <div className="px-4 py-2 border-b border-slate-100">
                      <div className="text-xs font-bold text-slate-900 truncate">{user.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                    </div>
                    {(user.role === 'retailer' || user.role === 'wholesaler') && (
                      <Link
                        to={`/dashboard/${user.role}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-[#2874F0] hover:bg-blue-50"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        {user.role === 'retailer' ? 'Retailer Dashboard' : 'Wholesaler Dashboard'}
                      </Link>
                    )}
                    <Link
                      to="/orders"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-slate-50"
                    >
                      <Package className="h-4 w-4 text-slate-500" />
                      My Orders &amp; Tracking
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-slate-50"
                    >
                      <Heart className="h-4 w-4 text-slate-500" />
                      Wishlist ({wishlist.length})
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                        navigate('/');
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="rounded-lg bg-white px-4 py-1.5 text-sm font-bold text-[#2874F0] hover:bg-blue-50 transition shadow-xs cursor-pointer"
              >
                Login
              </button>
            )}

            <Link
              to="/orders"
              className="hidden md:flex items-center gap-1.5 text-sm font-semibold hover:text-amber-300 transition"
            >
              <Package className="h-4 w-4" />
              <span>Orders</span>
            </Link>

            <Link
              to="/wishlist"
              className="hidden sm:flex relative items-center gap-1 text-sm font-semibold hover:text-amber-300 transition"
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative flex items-center gap-1.5 rounded-lg bg-blue-700/60 hover:bg-blue-700 px-3 py-1.5 text-sm font-bold transition"
            >
              <ShoppingCart className="h-4 w-4 text-amber-300" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF9F00] px-1.5 text-xs font-extrabold text-slate-950">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      <nav className="bg-white border-b border-slate-200">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto no-scrollbar px-4 py-2 text-xs sm:text-sm font-medium text-slate-700">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={cat === 'All' ? '/products' : `/products?category=${encodeURIComponent(cat)}`}
              className="shrink-0 rounded-md px-3 py-1 hover:bg-blue-50 hover:text-[#2874F0] transition"
            >
              {cat}
            </Link>
          ))}
          <div className="ml-auto shrink-0 pl-3">
            <Link
              to="/products?listingType=wholesale"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 hover:bg-amber-200 px-3 py-1 text-xs font-bold text-amber-900 transition"
            >
              <Building2 className="h-3.5 w-3.5 text-amber-700" />
              Wholesale B2B Hub
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
