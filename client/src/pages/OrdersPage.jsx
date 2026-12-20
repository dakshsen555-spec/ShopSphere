import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle2, Clock, KeyRound, MessageSquare } from 'lucide-react';
import { apiRequest, formatINR } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const STAGES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function OrdersPage() {
  const { user, setAuthModalOpen } = useAuth();
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('orders');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    Promise.all([apiRequest('/orders/mine'), apiRequest('/inquiries/mine')])
      .then(([oRes, iRes]) => {
        setOrders(oRes.orders || []);
        setInquiries(iRes.inquiries || []);
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl bg-white p-10 border border-slate-200 space-y-4">
          <Package className="mx-auto h-12 w-12 text-[#2874F0]" />
          <h1 className="text-xl font-extrabold text-slate-900">Sign in to view your orders</h1>
          <p className="text-sm text-slate-500">
            Track live delivery stages, view your 4-digit delivery OTP, and check seller replies.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="rounded-xl bg-[#2874F0] px-6 py-2.5 text-sm font-bold text-white cursor-pointer"
          >
            Login / Register
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Orders &amp; Inquiries</h1>
          <p className="text-xs text-slate-500">
            Signed in as <strong>{user.name}</strong> ({user.role})
          </p>
        </div>

        <div className="flex rounded-xl bg-white p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`rounded-lg px-4 py-1.5 text-sm font-bold cursor-pointer transition ${
              tab === 'orders' ? 'bg-[#2874F0] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            My Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('inquiries')}
            className={`rounded-lg px-4 py-1.5 text-sm font-bold cursor-pointer transition ${
              tab === 'inquiries' ? 'bg-[#2874F0] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            My Queries ({inquiries.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-white animate-pulse border border-slate-200" />
      ) : tab === 'orders' ? (
        orders.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center border border-slate-200">
            <p className="font-bold text-slate-800">No orders placed yet</p>
            <Link
              to="/products"
              className="mt-3 inline-block rounded-xl bg-[#2874F0] px-5 py-2 text-sm font-bold text-white"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const currentIdx = STAGES.indexOf(order.status);
              return (
                <div
                  key={order._id}
                  className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 px-5 py-3.5 border-b border-slate-200 text-xs sm:text-sm">
                    <div className="flex flex-wrap items-center gap-4">
                      <div>
                        <span className="text-slate-500">Order ID: </span>
                        <strong className="text-slate-900">{order.orderNumber}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Total: </span>
                        <strong className="text-slate-900">{formatINR(order.totalAmount)}</strong>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          order.paymentStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.paymentMethod.toUpperCase()} · {order.paymentStatus}
                      </span>
                    </div>

                    {!order.otpVerified ? (
                      <div className="inline-flex items-center gap-2 rounded-lg bg-blue-100 px-3 py-1 text-xs font-extrabold text-[#1A56DB]">
                        <KeyRound className="h-3.5 w-3.5" />
                        Delivery OTP: <span className="tracking-widest">{order.deliveryOtp}</span>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> OTP Verified &amp; Delivered
                      </span>
                    )}
                  </div>

                  <div className="p-5 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3.5">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-16 w-16 rounded-lg object-cover border border-slate-200"
                          />
                          <div className="min-w-0">
                            <Link
                              to={`/product/${item.product}`}
                              className="text-sm font-bold text-slate-900 hover:text-[#2874F0] line-clamp-1"
                            >
                              {item.title}
                            </Link>
                            <p className="text-xs text-slate-500">
                              Qty: {item.quantity} · {formatINR(item.price)} each
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                        Order Tracking
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                        {STAGES.map((stage, idx) => {
                          const done = idx <= currentIdx;
                          return (
                            <div
                              key={stage}
                              className={`rounded-xl border p-2.5 text-center transition ${
                                done
                                  ? 'border-[#2874F0] bg-blue-50 text-[#1A56DB]'
                                  : 'border-slate-200 bg-slate-50 text-slate-400'
                              }`}
                            >
                              <div className="mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold bg-white border border-current">
                                {done ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-3.5 w-3.5" />}
                              </div>
                              <div className="text-[11px] font-bold leading-tight">{stage}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-3">
          {inquiries.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center border border-slate-200 text-sm text-slate-500">
              You haven&apos;t submitted any product inquiries yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq._id}
                className="rounded-2xl bg-white p-5 border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-[#2874F0]" />
                    <Link
                      to={inq.product?._id ? `/product/${inq.product._id}` : '/products'}
                      className="text-sm font-bold text-slate-900 hover:text-[#2874F0]"
                    >
                      {inq.product?.title || inq.subject}
                    </Link>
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
                <p className="text-sm text-slate-700">{inq.message}</p>
                {inq.reply && (
                  <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-sm text-slate-800">
                    <strong className="text-xs text-[#2874F0]">
                      Reply from {inq.seller?.businessName || inq.seller?.name}:
                    </strong>{' '}
                    {inq.reply}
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
