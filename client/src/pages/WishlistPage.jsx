import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">
          My Wishlist ({wishlist.length})
        </h1>
      </div>

      {wishlist.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center border border-slate-200 space-y-3">
          <Heart className="mx-auto h-12 w-12 text-slate-300" />
          <p className="text-lg font-bold text-slate-800">No saved items yet</p>
          <p className="text-sm text-slate-500">
            Tap the heart icon on any product to save it here for later.
          </p>
          <Link
            to="/products"
            className="inline-block rounded-xl bg-[#2874F0] px-5 py-2 text-sm font-bold text-white"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {wishlist.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
