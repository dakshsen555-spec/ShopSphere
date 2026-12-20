import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Plus,
  Trash2,
  Truck,
  MessageSquare,
  KeyRound,
  IndianRupee,
  Building2,
  Send
} from 'lucide-react';
import { apiRequest, formatINR } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const NEXT_STAGE = {
  Placed: 'Confirmed',
  Confirmed: 'Packed',
  Packed: 'Shipped',
  Shipped: 'Out for Delivery'
};

export default function SellerDashboard({ expectedRole }) {
  const { user, setAuthModalOpen } = useAuth();
  const { notify } = useCart();

  const [tab, setTab] = useState('orders');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const [otpInputs, setOtpInputs] = useState({});
  const [replyInputs, setReplyInputs] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);

  const [newProduct, setNewProduct] = useState({
    title: '',
    brand: '',
    category: 'Electronics',
    price: '',
    mrp: '',
    stock: '25',
    moq: '1',
    description: '',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'
  });

  useEffect(() => {
    if (!user || (user.role !== 'retailer' && user.role !== 'wholesaler')) {
      setLoading(false);
      return;
    }

    Promise.all([
      apiRequest(`/products?seller=${user.id}`),
      apiRequest('/orders/seller'),
      apiRequest('/inquiries/seller')
    ])
      .then(([pRes, oRes, iRes]) => {
        setProducts(pRes.products || []);
        setOrders(oRes.orders || []);
        setInquiries(iRes.inquiries || []);
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl bg-white p-10 border border-slate-200 space-y-4">
          <LayoutDashboard className="mx-auto h-12 w-12 text-[#2874F0]" />
          <h1 className="text-xl font-extrabold text-slate-900">
            Sign in to access the {expectedRole} dashboard
          </h1>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="rounded-xl bg-[#2874F0] px-6 py-2.5 text-sm font-bold text-white cursor-pointer"
          >
            Login with Demo {expectedRole} Account
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== 'retailer' && user.role !== 'wholesaler') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl bg-white p-10 border border-slate-200 space-y-3">
          <h2 className="text-xl font-bold text-slate-900">Seller Portal Restricted</h2>
          <p className="text-sm text-slate-500">
            You are signed in as a <strong>Customer</strong>. Switch to a Retailer or Wholesaler
            account to manage inventory and fulfill orders.
          </p>
        </div>
      </div>
    );
  }

  async function handleAdvanceStage(orderId, nextStatus) {
    try {
      const data = await apiRequest(`/orders/${orderId}/stage`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      notify(`Order updated to ${nextStatus}`);
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleVerifyOtp(orderId) {
    const otp = otpInputs[orderId] || '';
    if (!otp.trim()) {
      notify('Enter the 4-digit OTP from the buyer', 'error');
      return;
    }
    try {
      const data = await apiRequest(`/orders/${orderId}/verify-otp`, {
        method: 'POST',
        body: JSON.stringify({ otp })
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      notify('OTP Verified! Order marked Delivered.');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    try {
      const data = await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newProduct,
          images: [newProduct.image]
        })
      });
      setProducts((prev) => [data.product, ...prev]);
      setShowAddForm(false);
      setNewProduct({
        title: '',
        brand: '',
        category: 'Electronics',
        price: '',
        mrp: '',
        stock: '25',
        moq: user.role === 'wholesaler' ? '10' : '1',
        description: '',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'
      });
      notify('Product added to catalog!');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteProduct(productId) {
    try {
      await apiRequest(`/products/${productId}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      notify('Product removed', 'info');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleReplyInquiry(inquiryId) {
    const reply = replyInputs[inquiryId] || '';
    if (!reply.trim()) return;
    try {
      const data = await apiRequest(`/inquiries/${inquiryId}/reply`, {
        method: 'PATCH',
        body: JSON.stringify({ reply })
      });
      setInquiries((prev) => prev.map((i) => (i._id === inquiryId ? data.inquiry : i)));
      setReplyInputs((prev) => ({ ...prev, [inquiryId]: '' }));
      notify('Reply sent to buyer!');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const openInquiries = inquiries.filter((i) => i.status === 'Open').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#2874F0] to-[#1A56DB] p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            {user.role} PORTAL
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold">
            {user.businessName || user.name} Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-blue-100">
            Manage catalog listings, OTP-verified order deliveries, and buyer inquiries.
          </p>
        </div>

        {user.role === 'retailer' && (
          <Link
            to="/products?listingType=wholesale"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF9F00] hover:bg-amber-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 transition"
          >
            <Building2 className="h-4 w-4" />
            Source Wholesale Stock
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Gross Order Value</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatINR(totalRevenue)}
          </div>
        </div>
        <div className="rounded-xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Active Listings</span>
            <Package className="h-4 w-4 text-[#2874F0]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{products.length}</div>
        </div>
        <div className="rounded-xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Orders to Fulfill</span>
            <Truck className="h-4 w-4 text-[#FB641B]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{orders.length}</div>
        </div>
        <div className="rounded-xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Open Queries</span>
            <MessageSquare className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">{openInquiries}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'orders', label: `Order Fulfillment (${orders.length})` },
          { id: 'catalog', label: `Catalog Management (${products.length})` },
          { id: 'inquiries', label: `Buyer Inquiries (${inquiries.length})` }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-bold cursor-pointer transition ${
              tab === t.id
                ? 'bg-[#2874F0] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-white animate-pulse border border-slate-200" />
      ) : tab === 'orders' ? (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center border border-slate-200 text-slate-500">
              No incoming orders yet.
            </div>
          ) : (
            orders.map((order) => {
              const nextStage = NEXT_STAGE[order.status];
              return (
                <div
                  key={order._id}
                  className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-sm font-extrabold text-slate-900">
                        {order.orderNumber}
                      </span>
                      <span className="ml-3 text-xs text-slate-500">
                        Buyer: <strong>{order.buyer?.name}</strong> ({order.buyerRole})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#2874F0]">
                        Stage: {order.status}
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 text-xs text-slate-600">
                      {order.items.map((item, i) => (
                        <div key={i}>
                          {item.quantity} × <strong>{item.title}</strong> ({formatINR(item.price)})
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {nextStage && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceStage(order._id, nextStage)}
                          className="rounded-lg bg-[#2874F0] hover:bg-[#1A56DB] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                        >
                          Mark as {nextStage}
                        </button>
                      )}

                      {order.status === 'Out for Delivery' && !order.otpVerified && (
                        <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-1.5 border border-amber-200">
                          <KeyRound className="h-4 w-4 text-amber-700 ml-1" />
                          <input
                            type="text"
                            maxLength={4}
                            placeholder="Buyer OTP"
                            value={otpInputs[order._id] || ''}
                            onChange={(e) =>
                              setOtpInputs({ ...otpInputs, [order._id]: e.target.value })
                            }
                            className="w-24 rounded border border-amber-300 bg-white px-2 py-1 text-xs font-bold focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleVerifyOtp(order._id)}
                            className="rounded bg-emerald-600 hover:bg-emerald-700 px-3 py-1 text-xs font-bold text-white cursor-pointer"
                          >
                            Verify &amp; Deliver
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : tab === 'catalog' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddForm((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FB641B] hover:bg-[#ea580c] px-4 py-2 text-sm font-bold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add New Listing
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateProduct}
              className="rounded-2xl bg-white p-6 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Product Title"
                value={newProduct.title}
                onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Brand"
                value={newProduct.brand}
                onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {['Electronics', 'Mobiles', 'Fashion', 'Home & Kitchen', 'Appliances', 'Beauty', 'Sports'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
              <input
                type="number"
                required
                placeholder="Selling Price (INR)"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="MRP (INR)"
                value={newProduct.mrp}
                onChange={(e) => setNewProduct({ ...newProduct, mrp: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="Stock Qty"
                value={newProduct.stock}
                onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                placeholder="MOQ (1 for retail)"
                value={newProduct.moq}
                onChange={(e) => setNewProduct({ ...newProduct, moq: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="Image URL"
                value={newProduct.image}
                onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                placeholder="Product Description"
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="sm:col-span-2 rounded-xl bg-[#2874F0] hover:bg-[#1A56DB] py-2.5 text-sm font-bold text-white cursor-pointer"
              >
                Publish Product
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((p) => (
              <div
                key={p._id}
                className="flex items-center gap-4 rounded-xl bg-white p-4 border border-slate-200"
              >
                <img
                  src={p.images?.[0]}
                  alt={p.title}
                  className="h-16 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${p._id}`}
                    className="text-sm font-bold text-slate-900 hover:text-[#2874F0] line-clamp-1"
                  >
                    {p.title}
                  </Link>
                  <div className="text-xs text-slate-500">
                    {formatINR(p.price)} · Stock: <strong>{p.stock}</strong> · {p.category}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(p._id)}
                  className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center border border-slate-200 text-slate-500">
              No buyer inquiries yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq._id}
                className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-extrabold text-slate-900">{inq.subject}</span>
                    <span className="ml-2 text-xs text-slate-500">
                      on <strong>{inq.product?.title}</strong> · from{' '}
                      <strong>{inq.buyer?.name}</strong> ({inq.buyer?.role})
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      inq.status === 'Answered'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {inq.status}
                  </span>
                </div>

                <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3">{inq.message}</p>

                {inq.reply ? (
                  <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 text-sm text-slate-800">
                    <strong className="text-xs text-[#2874F0]">Your Reply:</strong> {inq.reply}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Write your response to the buyer..."
                      value={replyInputs[inq._id] || ''}
                      onChange={(e) =>
                        setReplyInputs({ ...replyInputs, [inq._id]: e.target.value })
                      }
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleReplyInquiry(inq._id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2874F0] hover:bg-[#1A56DB] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" /> Reply
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
