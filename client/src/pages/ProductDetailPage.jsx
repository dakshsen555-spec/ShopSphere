import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Star,
  ShoppingCart,
  Zap,
  Heart,
  ShieldCheck,
  Truck,
  MapPin,
  MessageSquare,
  Send,
  CheckCircle2,
  Building2
} from 'lucide-react';
import { apiRequest, discountPercent, formatINR } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, setAuthModalOpen } = useAuth();
  const { addToCart, toggleWishlist, wishlist, notify } = useCart();

  const [product, setProduct] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState('560038');
  const [pinResult, setPinResult] = useState('Delivery in 2 business days · OTP Verified');
  const [loading, setLoading] = useState(true);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  const [inqSubject, setInqSubject] = useState('');
  const [inqMessage, setInqMessage] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([apiRequest(`/products/${id}`), apiRequest(`/inquiries/product/${id}`)])
      .then(([pRes, iRes]) => {
        setProduct(pRes.product);
        setQty(pRes.product?.moq || 1);
        setInquiries(iRes.inquiries || []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="h-96 rounded-2xl bg-white animate-pulse border border-slate-200" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-800">Product not found</h2>
      </div>
    );
  }

  const isWishlisted = wishlist.some((w) => w._id === product._id);
  const off = discountPercent(product.price, product.mrp);

  function checkPincode(e) {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode)) {
      setPinResult(`Express delivery available to ${pincode} in 2 days · OTP Verified`);
    } else {
      setPinResult('Enter a valid 6-digit pincode');
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const data = await apiRequest(`/products/${id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment
        })
      });
      setProduct(data.product);
      setReviewTitle('');
      setReviewComment('');
      notify('Review submitted!');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleInquirySubmit(e) {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const data = await apiRequest('/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          productId: product._id,
          subject: inqSubject,
          message: inqMessage
        })
      });
      setInquiries((prev) => [data.inquiry, ...prev]);
      setInqSubject('');
      setInqMessage('');
      notify('Inquiry sent to seller!');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-8">
      <div className="rounded-2xl bg-white p-5 sm:p-8 border border-slate-200 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="aspect-square overflow-hidden rounded-xl bg-slate-100 border border-slate-200 relative">
            <img
              src={product.images?.[activeImg] || product.images?.[0]}
              alt={product.title}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md cursor-pointer"
            >
              <Heart
                className={`h-5 w-5 ${
                  isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-500'
                }`}
              />
            </button>
          </div>

          {product.images?.length > 1 && (
            <div className="flex gap-2.5">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImg(idx)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 cursor-pointer ${
                    activeImg === idx ? 'border-[#2874F0]' : 'border-slate-200'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, qty)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#FF9F00] hover:bg-amber-400 disabled:bg-slate-300 py-3.5 text-sm font-extrabold text-slate-950 shadow-sm transition cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4" />
              ADD TO CART
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                addToCart(product, qty);
                navigate('/cart');
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#FB641B] hover:bg-[#ea580c] disabled:bg-slate-300 py-3.5 text-sm font-extrabold text-white shadow-sm transition cursor-pointer"
            >
              <Zap className="h-4 w-4" />
              BUY NOW
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#2874F0]">
              <span>{product.brand}</span>
              <span>·</span>
              <span>{product.category}</span>
              {product.listingType === 'wholesale' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-800">
                  <Building2 className="h-3 w-3" /> Wholesale B2B
                </span>
              )}
            </div>
            <h1 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-slate-900">
              {product.title}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
                <Star className="h-3 w-3 fill-white" />
              </span>
              <span className="text-sm text-slate-500">
                {product.numReviews || 0} Ratings &amp; Reviews
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Sold by{' '}
                <strong className="text-slate-800">
                  {product.seller?.businessName || product.seller?.name}
                </strong>{' '}
                ({product.seller?.role})
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-slate-900">{formatINR(product.price)}</span>
              {product.mrp > product.price && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="text-sm font-bold text-emerald-600">{off}% off</span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Inclusive of all taxes ·{' '}
              {product.stock > 0 ? (
                <span className="font-semibold text-emerald-700">
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="font-semibold text-rose-600">Currently Out of Stock</span>
              )}
              {product.moq > 1 && (
                <span className="ml-2 font-semibold text-amber-700">
                  · Minimum Order Qty: {product.moq}
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-slate-700">Quantity:</span>
            <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(product.moq || 1, q - 1))}
                className="px-3 py-1.5 text-sm font-bold hover:bg-slate-100 cursor-pointer"
              >
                -
              </button>
              <span className="px-4 py-1.5 text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                className="px-3 py-1.5 text-sm font-bold hover:bg-slate-100 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <form onSubmit={checkPincode} className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Check Delivery Availability
            </label>
            <div className="flex max-w-xs gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-[#2874F0]" />
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  maxLength={6}
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-1.5 text-sm focus:border-[#2874F0] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                Check
              </button>
            </div>
            <p className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" />
              {pinResult}
            </p>
          </form>

          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">Product Description</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
          </div>

          {product.specs?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">Specifications</h3>
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <tbody>
                    {product.specs.map((sp, i) => (
                      <tr key={i} className="border-b border-slate-100 last:border-0">
                        <td className="w-1/3 bg-slate-50 px-4 py-2 font-medium text-slate-600">
                          {sp.label}
                        </td>
                        <td className="px-4 py-2 text-slate-900">{sp.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#2874F0]" /> OTP-Secured Handover
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> 7-Day Easy Replacement
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Ratings &amp; Reviews</h2>
            <span className="text-xs font-semibold text-slate-500">
              {product.numReviews} total reviews
            </span>
          </div>

          <form onSubmit={handleReviewSubmit} className="rounded-xl bg-slate-50 p-4 space-y-3 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-600">Write a Review</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="cursor-pointer"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Review headline"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-[#2874F0] focus:outline-none"
            />
            <textarea
              rows={2}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience with this product..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-[#2874F0] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#2874F0] hover:bg-[#1A56DB] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              Submit Review
            </button>
          </form>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {product.reviews?.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Be the first to review!</p>
            ) : (
              product.reviews.map((rev, i) => (
                <div key={i} className="border-b border-slate-100 pb-3 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                      {rev.rating} <Star className="h-2.5 w-2.5 fill-white" />
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {rev.title || 'Verified Purchase'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
                  <p className="mt-1 text-xs text-slate-400">By {rev.userName}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-[#2874F0]" />
            <h2 className="text-lg font-extrabold text-slate-900">
              Questions &amp; Answers
            </h2>
          </div>

          <form onSubmit={handleInquirySubmit} className="rounded-xl bg-blue-50/70 p-4 space-y-3 border border-blue-100">
            <input
              type="text"
              value={inqSubject}
              onChange={(e) => setInqSubject(e.target.value)}
              placeholder="Subject (e.g. Warranty, Bulk Quote, Compatibility)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-[#2874F0] focus:outline-none"
            />
            <textarea
              rows={2}
              required
              value={inqMessage}
              onChange={(e) => setInqMessage(e.target.value)}
              placeholder="Ask the retailer or wholesaler directly..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-[#2874F0] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FB641B] hover:bg-[#ea580c] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> Send Inquiry
            </button>
          </form>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {inquiries.length === 0 ? (
              <p className="text-sm text-slate-500">
                No product inquiries yet. Ask a question above!
              </p>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq._id}
                  className="rounded-xl border border-slate-200 p-3.5 space-y-2 bg-slate-50/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{inq.subject}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        inq.status === 'Answered'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">
                    <strong className="text-xs text-slate-500">Q:</strong> {inq.message}
                  </p>
                  {inq.reply && (
                    <div className="rounded-lg bg-white p-2.5 border border-blue-100 text-sm text-slate-800">
                      <strong className="text-xs text-[#2874F0]">Seller Reply:</strong> {inq.reply}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
