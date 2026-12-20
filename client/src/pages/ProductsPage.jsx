import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw, Star } from 'lucide-react';
import { apiRequest } from '../utils/api';
import ProductCard from '../components/ProductCard';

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

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'All';
  const listingType = searchParams.get('listingType') || 'retail';
  const sort = searchParams.get('sort') || 'latest';
  const minRating = searchParams.get('minRating') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const isDeal = searchParams.get('isDeal') || '';

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category && category !== 'All') params.set('category', category);
    if (listingType) params.set('listingType', listingType);
    if (sort) params.set('sort', sort);
    if (minRating) params.set('minRating', minRating);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (isDeal) params.set('isDeal', isDeal);

    apiRequest(`/products?${params.toString()}`)
      .then((data) => setProducts(data.products || []))
      .finally(() => setLoading(false));
  }, [q, category, listingType, sort, minRating, maxPrice, isDeal]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 space-y-5">
          <div className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <SlidersHorizontal className="h-4 w-4 text-[#2874F0]" />
                Filters
              </div>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2874F0] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Marketplace Mode
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'retail', label: 'Retail' },
                  { id: 'wholesale', label: 'Wholesale B2B' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateParam('listingType', m.id)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold cursor-pointer transition ${
                      listingType === m.id
                        ? 'border-[#2874F0] bg-blue-50 text-[#2874F0]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Category
              </h3>
              <div className="space-y-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => updateParam('category', cat)}
                    className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-sm cursor-pointer transition ${
                      category === cat
                        ? 'bg-[#2874F0] font-semibold text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Max Price
              </h3>
              <div className="space-y-1.5 text-sm">
                {[
                  { label: 'Any Price', val: '' },
                  { label: 'Under ₹5,000', val: '5000' },
                  { label: 'Under ₹15,000', val: '15000' },
                  { label: 'Under ₹50,000', val: '50000' }
                ].map((opt) => (
                  <label key={opt.label} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="maxPrice"
                      checked={maxPrice === opt.val}
                      onChange={() => updateParam('maxPrice', opt.val)}
                      className="accent-[#2874F0]"
                    />
                    <span className="text-slate-700">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Customer Rating
              </h3>
              <div className="space-y-1.5 text-sm">
                {[
                  { label: 'All Ratings', val: '' },
                  { label: '4★ & above', val: '4' },
                  { label: '4.5★ & above', val: '4.5' }
                ].map((opt) => (
                  <label key={opt.label} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="minRating"
                      checked={minRating === opt.val}
                      onChange={() => updateParam('minRating', opt.val)}
                      className="accent-[#2874F0]"
                    />
                    <span className="flex items-center gap-1 text-slate-700">
                      {opt.label}
                      {opt.val && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <main className="lg:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-5 py-3.5 border border-slate-200 shadow-xs">
            <div className="text-sm text-slate-700">
              Showing <span className="font-bold text-slate-900">{products.length}</span>{' '}
              {listingType === 'wholesale' ? 'wholesale B2B' : 'retail'} results
              {q && (
                <span>
                  {' '}
                  for &ldquo;<span className="font-semibold text-[#2874F0]">{q}</span>&rdquo;
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-xs font-semibold text-slate-500">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-[#2874F0] focus:outline-none"
              >
                <option value="latest">Newest First</option>
                <option value="rating">Top Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-72 rounded-xl bg-white animate-pulse border border-slate-200" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-xl bg-white p-12 text-center border border-slate-200">
              <p className="text-lg font-bold text-slate-800">No matching products found</p>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing some filters or switching between Retail and Wholesale B2B.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
