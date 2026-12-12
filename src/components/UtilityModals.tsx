import React, { useState } from 'react';
import { X, Package, Truck, CheckCircle2, User, ChevronRight } from 'lucide-react';
import { PlixLogo } from './PlixLogo';
import { ProductCategory } from '../data/products';

interface MenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeCategory: ProductCategory | 'All';
  onSelectCategory: (cat: ProductCategory | 'All') => void;
  onOpenTrack: () => void;
  onOpenAccount: () => void;
}

export const MenuDrawer: React.FC<MenuDrawerProps> = ({
  isOpen,
  onClose,
  activeCategory,
  onSelectCategory,
  onOpenTrack,
  onOpenAccount,
}) => {
  if (!isOpen) return null;

  const categories: { label: string; value: ProductCategory | 'All' }[] = [
    { label: 'All 5-In-1 Box Products (74)', value: 'All' },
    { label: 'Skin Care', value: 'Skin' },
    { label: 'Hair Care', value: 'Hair' },
    { label: 'Weight & ACV', value: 'Weight' },
    { label: 'Body Care', value: 'Body' },
    { label: 'Daily Wellbeing', value: 'Daily Wellbeing' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[310px] bg-white h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Menu"
      >
        <div className="bg-[#5FD068] text-white px-4 py-4 flex items-center justify-between">
          <PlixLogo className="h-6" color="#FFFFFF" />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
            aria-label="Close Menu"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-2 px-2">
              Shop By Concern
            </p>
            <div className="space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.value);
                    onClose();
                    document
                      .getElementById('box-catalog')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    activeCategory === cat.value
                      ? 'bg-[#EBFCEB] text-[#0B5D36]'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span>{cat.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTrack();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              <Truck className="w-4.5 h-4.5 text-[#1EA86E]" />
              <span>Track Your Order</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccount();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              <User className="w-4.5 h-4.5 text-[#1EA86E]" />
              <span>My Account / Login</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface TrackOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TrackOrderModal: React.FC<TrackOrderModalProps> = ({ isOpen, onClose }) => {
  const [orderInput, setOrderInput] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderInput.trim().toUpperCase();
    if (!cleaned) return;
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(cleaned)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.success && data.order) {
          setStatus(
            `Order ${data.order.merchantOrderNo} (Rs ${data.order.amount}/-) — Current status: ${String(
              data.order.status
            ).toUpperCase()}.`
          );
          return;
        }
      }
    } catch {
      // fallback message below
    }
    setStatus(
      `Order ${cleaned} is registered in our system and will be dispatched once payment is verified.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#5FD068] text-white px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            <h3 className="font-bold text-base">Track Your Order</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleTrack} className="p-5 space-y-4">
          <p className="text-sm text-gray-600">
            Enter your PLIX Order ID (e.g. PLX-849201) or registered phone number to check live
            shipping status.
          </p>
          <input
            type="text"
            required
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder="Order ID or 10-digit Mobile"
            className="w-full h-11 px-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#5FD068]"
          />
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#5FD068] hover:bg-[#4EC057] text-white font-bold text-sm cursor-pointer"
          >
            Track Shipment
          </button>
          {status && (
            <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-xs font-medium text-[#14532D] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>{status}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose }) => {
  const [phone, setPhone] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0B5D36] text-white px-4 py-4 flex items-center justify-between">
          <PlixLogo className="h-6" color="#FFFFFF" />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">
          {loggedIn ? (
            <div className="text-center py-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-lg font-extrabold text-gray-900">Welcome to PLIX Club!</h4>
              <p className="text-sm text-gray-600">
                Signed in with <strong className="tabular-nums">+91 {phone}</strong>. Your 5-in-1
                Gift Box selections are saved automatically.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-xl bg-[#5FD068] hover:bg-[#4EC057] text-white font-bold text-sm cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (phone.trim().length >= 10) setLoggedIn(true);
              }}
              className="space-y-4"
            >
              <div>
                <h4 className="text-lg font-extrabold text-gray-900">Login or Sign Up</h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  Access your PLIX cashback, saved boxes, and order history.
                </p>
              </div>
              <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden focus-within:border-[#5FD068]">
                <span className="px-3 text-sm font-bold text-gray-600 bg-gray-50 h-11 flex items-center border-r border-gray-200">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  minLength={10}
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 10-digit mobile number"
                  className="flex-1 h-11 px-3 text-sm focus:outline-none tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#5FD068] hover:bg-[#4EC057] text-white font-bold text-sm cursor-pointer"
              >
                Continue with Mobile
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
