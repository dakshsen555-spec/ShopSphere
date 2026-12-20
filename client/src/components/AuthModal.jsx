import { useState } from 'react';
import { X, ShieldCheck, Store, Truck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const DEMO_ACCOUNTS = [
  {
    role: 'customer',
    label: 'Customer',
    email: 'shopsphere.customer@gmail.com',
    icon: User,
    desc: 'Shop retail, track OTP orders & ask sellers'
  },
  {
    role: 'retailer',
    label: 'Retailer',
    email: 'shopsphere.retailer@gmail.com',
    icon: Store,
    desc: 'Manage retail catalog, fulfill orders & buy wholesale'
  },
  {
    role: 'wholesaler',
    label: 'Wholesaler',
    email: 'shopsphere.wholesaler@gmail.com',
    icon: Truck,
    desc: 'Manage B2B bulk inventory & supply retailers'
  }
];

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register } = useAuth();
  const { notify } = useCart();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [businessName, setBusinessName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email.trim())) {
      setError('Please enter a valid Gmail ID ending with @gmail.com');
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const u = await login(email, password);
        notify(`Welcome back, ${u.name}!`);
      } else {
        const u = await register({ name, email, password, role, businessName });
        notify(`Account created as ${u.role}!`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin(demoEmail) {
    setError('');
    setSubmitting(true);
    try {
      const u = await login(demoEmail, 'password123');
      notify(`Signed in as ${u.name} (${u.role})`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl grid md:grid-cols-5">
        <div className="md:col-span-2 bg-gradient-to-br from-[#2874F0] to-[#1A56DB] p-7 text-white flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              SECURE ACCOUNT ACCESS
            </div>
            <h2 className="mt-4 text-2xl font-bold leading-tight">
              {mode === 'login' ? 'Sign in to ShopSphere' : 'Join ShopSphere'}
            </h2>
            <p className="mt-2 text-sm text-blue-100 leading-relaxed">
              One unified platform for Customers, Retailers, and Wholesale Distributors.
            </p>
          </div>

          <div className="mt-8 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              Instant Demo Accounts
            </p>
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              return (
                <button
                  key={acc.role}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin(acc.email)}
                  className="w-full rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 p-2.5 text-left transition flex items-start gap-2.5 cursor-pointer"
                >
                  <Icon className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">{acc.label} Demo</div>
                    <div className="text-[11px] text-amber-200 font-medium">{acc.email}</div>
                    <div className="text-[11px] text-blue-100 leading-snug">{acc.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="md:col-span-3 p-7 relative">
          <button
            onClick={() => setAuthModalOpen(false)}
            className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex gap-4 border-b border-slate-200 pb-3 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`text-sm font-semibold pb-1 cursor-pointer ${
                mode === 'login'
                  ? 'text-[#2874F0] border-b-2 border-[#2874F0]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`text-sm font-semibold pb-1 cursor-pointer ${
                mode === 'register'
                  ? 'text-[#2874F0] border-b-2 border-[#2874F0]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Riya Verma"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Account Role</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['customer', 'retailer', 'wholesaler'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`rounded-lg border py-2 text-xs font-semibold capitalize cursor-pointer transition ${
                          role === r
                            ? 'border-[#2874F0] bg-blue-50 text-[#2874F0]'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                {role !== 'customer' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Business / Store Name
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Nova Electronics Pvt Ltd"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
                    />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Gmail ID</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2874F0] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#FB641B] hover:bg-[#ea580c] py-2.5 text-sm font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Login to ShopSphere'
                : 'Register & Continue'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
