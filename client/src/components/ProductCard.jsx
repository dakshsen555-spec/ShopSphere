import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Building2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { discountPercent, formatINR } from '../utils/api';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const isWishlisted = wishlist.some((w) => w._id === product._id);
  const off = discountPercent(product.price, product.mrp);

  return (
    <div className="group flex flex-col rounded-xl bg-white border border-slate-200/80 hover:border-blue-300 hover:shadow-lg transition-all duration-200 overflow-hidden">
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <Link to={`/product/${product._id}`} className="block h-full w-full">
          <img
            src={product.images?.[0]}
            alt={product.title}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {off > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-[#FB641B] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
            {off}% OFF
          </span>
        )}

        {product.listingType === 'wholesale' && (
          <span className="absolute left-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-slate-900/85 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
            <Building2 className="h-3 w-3" />
            MOQ {product.moq}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle wishlist"
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 hover:bg-white shadow-sm transition cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 ${
              isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-500'
            }`}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
          <span>{product.brand}</span>
          <span className="text-[#2874F0]">{product.category}</span>
        </div>

        <Link
          to={`/product/${product._id}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-[#2874F0] transition leading-snug"
        >
          {product.title}
        </Link>

        <div className="mt-2 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
            {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
            <Star className="h-2.5 w-2.5 fill-white" />
          </span>
          <span className="text-xs text-slate-500">({product.numReviews || 0})</span>
        </div>

        <div className="mt-auto pt-3 flex items-end justify-between gap-2">
          <div>
            <div className="text-base font-extrabold text-slate-900">
              {formatINR(product.price)}
            </div>
            {product.mrp > product.price && (
              <div className="text-xs text-slate-400 line-through">{formatINR(product.mrp)}</div>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, product.moq || 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2874F0] hover:bg-[#1A56DB] disabled:bg-slate-300 px-3 py-1.5 text-xs font-bold text-white transition cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {product.stock > 0 ? 'Add' : 'Out'}
          </button>
        </div>
      </div>
    </div>
  );
}
