import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  ShieldCheck,
  CreditCard,
  Banknote,
  ArrowRight,
  CheckCircle2,
  ShoppingBag
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest, formatINR } from '../utils/api';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, clearCart, cartSubtotal, cartMrpTotal, notify } =
    useCart();
  const { user, setAuthModalOpen } = useAuth();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '+91 98765 43210',
    street: user?.address?.street || '42 Indiranagar 100ft Road',
    city: user?.address?.city || 'Bengaluru',
    state: user?.address?.state || 'Karnataka',
    pincode: user?.address?.pincode || '560038'
  });
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (!user) return;
    setAddress((prev) => ({
      fullName: prev.fullName || user.name || '',
      phone: prev.phone || user.phone || '+91 98765 43210',
      street: prev.street || user.address?.street || '42 Indiranagar 100ft Road',
      city: prev.city || user.address?.city || 'Bengaluru',
      state: prev.state || user.address?.state || 'Karnataka',
      pincode: prev.pincode || user.address?.pincode || '560038'
    }));
  }, [user]);

  const deliveryFee = cartSubtotal >= 499 || cartSubtotal === 0 ? 0 : 40;
  const totalSavings = Math.max(0, cartMrpTotal - cartSubtotal);
  const grandTotal = cartSubtotal + deliveryFee;

  async function handleCheckout(e) {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    setPlacing(true);
    try {
      let stripeSessionId = '';
      if (paymentMethod === 'stripe') {
        const intent = await apiRequest('/payments/create-intent', {
          method: 'POST',
          body: JSON.stringify({ amount: grandTotal })
        });
        stripeSessionId = intent.sessionId;
      }

      const data = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item._id,
            quantity: item.quantity
          })),
          shippingAddress: address,
          paymentMethod,
          paymentStatus: paymentMethod === 'stripe' ? 'Paid' : 'Pending',
          stripeSessionId
        })
      });

      clearCart();
      setConfirmedOrder(data.order);
      notify(`Order ${data.order.orderNumber} placed!`);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setPlacing(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl bg-white p-8 border border-slate-200 shadow-sm text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Order Placed Successfully!</h1>
            <p className="mt-1 text-sm text-slate-500">
              Order ID <strong className="text-slate-900">{confirmedOrder.orderNumber}</strong>
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#2874F0]">
              Your 4-Digit Delivery Verification OTP
            </div>
            <div className="mt-1 text-3xl font-black tracking-[0.35em] text-slate-900">
              {confirmedOrder.deliveryOtp}
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Share this OTP with the delivery partner only when you receive your package.
            </p>
          </div>

          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="rounded-xl bg-[#2874F0] hover:bg-[#1A56DB] px-6 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              Track Order Status
            </button>
            <Link
              to="/products"
              className="rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="rounded-2xl bg-white p-12 border border-slate-200 shadow-xs space-y-4">
          <ShoppingBag className="mx-auto h-14 w-14 text-slate-300" />
          <h2 className="text-xl font-extrabold text-slate-900">Your ShopSphere Cart is Empty</h2>
          <p className="text-sm text-slate-500">
            Explore electronics, fashion, and B2B wholesale deals to add items.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-[#2874F0] hover:bg-[#1A56DB] px-6 py-2.5 text-sm font-bold text-white"
          >
            Shop Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-5">
        Shopping Cart ({cart.length} items)
      </h1>

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
            {cart.map((item) => (
              <div key={item._id} className="flex flex-col sm:flex-row gap-4 p-4 sm:p-5">
                <Link to={`/product/${item._id}`} className="shrink-0">
                  <img
                    src={item.images?.[0]}
                    alt={item.title}
                    className="h-24 w-24 rounded-xl object-cover border border-slate-200"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item._id}`}
                    className="text-sm sm:text-base font-bold text-slate-900 hover:text-[#2874F0] line-clamp-2"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.brand} · {item.listingType === 'wholesale' ? `MOQ ${item.moq}` : 'Retail'}
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-base font-extrabold text-slate-900">
                      {formatINR(item.price)}
                    </span>
                    {item.mrp > item.price && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatINR(item.mrp)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                  <div className="inline-flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item._id, Math.max(item.moq || 1, item.quantity - 1))
                      }
                      className="px-2.5 py-1 text-sm font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="px-2.5 py-1 text-sm font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item._id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Delivery Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={address.fullName}
                onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Phone Number"
                value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Street / Building"
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Pincode"
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 space-y-4 sticky top-28">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-3">
              Price Details
            </h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Price ({cart.length} items)</span>
                <span className="font-medium">{formatINR(cartMrpTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span className="font-semibold">-{formatINR(totalSavings)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Delivery Charges</span>
                <span className="font-semibold text-emerald-600">
                  {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="border-t border-dashed border-slate-200 pt-3 flex justify-between text-base font-extrabold text-slate-900">
                <span>Total Amount</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
            </div>

            {totalSavings > 0 && (
              <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                You will save {formatINR(totalSavings)} on this order
              </div>
            )}

            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Payment Method
              </div>
              <label className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 cursor-pointer hover:bg-blue-50/50">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'stripe'}
                  onChange={() => setPaymentMethod('stripe')}
                  className="accent-[#2874F0]"
                />
                <CreditCard className="h-4 w-4 text-[#2874F0]" />
                <div>
                  <div className="text-sm font-bold text-slate-900">Credit / Debit Card &amp; UPI</div>
                  <div className="text-[11px] text-slate-500">Instant encrypted payment</div>
                </div>
              </label>

              <label className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 cursor-pointer hover:bg-blue-50/50">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="accent-[#2874F0]"
                />
                <Banknote className="h-4 w-4 text-emerald-600" />
                <div>
                  <div className="text-sm font-bold text-slate-900">Cash on Delivery</div>
                  <div className="text-[11px] text-slate-500">Pay at door with OTP</div>
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="w-full rounded-xl bg-[#FB641B] hover:bg-[#ea580c] py-3.5 text-sm font-extrabold text-white shadow-md transition cursor-pointer disabled:opacity-60"
            >
              {placing ? 'Processing Order...' : `PLACE ORDER · ${formatINR(grandTotal)}`}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-4 w-4 text-[#2874F0]" />
              Safe &amp; Secure Payments · OTP Delivery Protection
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
