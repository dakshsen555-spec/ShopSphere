import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, MessageSquare } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-14 bg-slate-900 text-slate-300">
      <div className="border-b border-slate-800 bg-slate-800/40">
        <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4 gap-6 px-4 py-6 text-sm">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-[#FF9F00] shrink-0" />
            <div>
              <div className="font-bold text-white">OTP-Verified Delivery</div>
              <div className="text-xs text-slate-400">4-digit buyer handshake security</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CreditCard className="h-8 w-8 text-[#2874F0] shrink-0" />
            <div>
              <div className="font-bold text-white">Secure Online Payments</div>
              <div className="text-xs text-slate-400">Encrypted card, UPI &amp; COD checkout</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-8 w-8 text-emerald-400 shrink-0" />
            <div>
              <div className="font-bold text-white">Live Order Tracking</div>
              <div className="text-xs text-slate-400">Real-time updates from pack to door</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MessageSquare className="h-8 w-8 text-amber-300 shrink-0" />
            <div>
              <div className="font-bold text-white">Direct Seller Queries</div>
              <div className="text-xs text-slate-400">Ask retailers &amp; wholesalers directly</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4 gap-8 px-4 py-10 text-xs">
        <div>
          <h3 className="text-sm font-bold text-white mb-3">ShopSphere</h3>
          <p className="text-slate-400 leading-relaxed">
            Your trusted destination for everyday shopping, verified retail sellers, and wholesale
            bulk orders.
          </p>
        </div>
        <div>
          <h4 className="font-bold text-white uppercase tracking-wider mb-3">Marketplace</h4>
          <ul className="space-y-2">
            <li><Link to="/products?category=Electronics" className="hover:text-white">Electronics</Link></li>
            <li><Link to="/products?category=Mobiles" className="hover:text-white">Mobiles</Link></li>
            <li><Link to="/products?category=Fashion" className="hover:text-white">Fashion</Link></li>
            <li><Link to="/products?listingType=wholesale" className="hover:text-amber-300">Wholesale B2B</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white uppercase tracking-wider mb-3">Role Portals</h4>
          <ul className="space-y-2">
            <li><Link to="/orders" className="hover:text-white">Customer Order Tracking</Link></li>
            <li><Link to="/dashboard/retailer" className="hover:text-white">Retailer Dashboard</Link></li>
            <li><Link to="/dashboard/wholesaler" className="hover:text-white">Wholesaler Supply Hub</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white uppercase tracking-wider mb-3">Help &amp; Support</h4>
          <ul className="space-y-2 text-slate-400">
            <li><Link to="/orders" className="hover:text-white">Track Your Order</Link></li>
            <li><Link to="/products" className="hover:text-white">Browse All Categories</Link></li>
            <li><span>24x7 Customer Care</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} ShopSphere Commerce. All rights reserved.
      </div>
    </footer>
  );
}
