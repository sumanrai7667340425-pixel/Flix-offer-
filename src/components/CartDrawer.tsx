import React, { useState } from 'react';
import {
  X,
  Gift,
  Trash2,
  Tag,
  ChevronRight,
  Plus,
  Minus,
  Truck,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { BOX_PRICE, Product } from '../data/products';

export interface CartBox {
  id: string;
  items: Product[];
  price: number;
  mrp: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartBoxes: CartBox[];
  onRemoveBox: (boxId: string) => void;
  onClearCart: () => void;
}

function isValidHttpsPaymentUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartBoxes,
  onRemoveBox,
  onClearCart,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [snowApplied, setSnowApplied] = useState(false);
  const [showOffersList, setShowOffersList] = useState(false);
  const [showPaymentSummary, setShowPaymentSummary] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'redirecting'>('cart');

  // Checkout form state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPincode, setCustomerPincode] = useState('');
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [orderId, setOrderId] = useState('');
  const [paidAmount, setPaidAmount] = useState('');

  if (!isOpen) return null;

  const boxesSubtotal = cartBoxes.length > 0 ? BOX_PRICE : 0;
  const boxesMrp = cartBoxes.length > 0 ? cartBoxes[0].mrp : 0;
  const rawTotal = boxesSubtotal;
  const dietPlanValue = cartBoxes.length > 0 ? 1000 : 0;
  const totalSavings = Math.max(0, boxesMrp - boxesSubtotal) + dietPlanValue;
  const amountFor5Freebies = Math.max(0, 1499 - boxesSubtotal);
  const progressPercent = Math.min(100, Math.round((boxesSubtotal / 1499) * 100));

  const handleApplySnow = () => {
    if (boxesSubtotal >= 999) {
      setSnowApplied(true);
      setCouponMessage('Code SNOW applied! 2 Winter Wellness Freebies unlocked.');
    } else {
      setCouponMessage('Add items worth ₹999+ to unlock SNOW freebies.');
    }
  };

  const handleApplyCustomCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'SNOW' || code === 'SNOW1' || code === 'SNOW2') {
      if (code === 'SNOW' && boxesSubtotal >= 999) {
        setSnowApplied(true);
        setCouponMessage('Code SNOW applied — 2 Freebies unlocked with your order!');
      } else if (code === 'SNOW1' && boxesSubtotal >= 1499) {
        setSnowApplied(true);
        setCouponMessage('Code SNOW1 applied — 5 Freebies unlocked with your order!');
      } else if (code === 'SNOW2' && boxesSubtotal >= 1999) {
        setSnowApplied(true);
        setCouponMessage('Code SNOW2 applied — 7 Freebies unlocked with your order!');
      } else {
        setCouponMessage(
          `Code ${code} requires a higher cart value. See coupon terms below.`
        );
      }
    } else {
      setCouponMessage('Coupon codes are not applicable with build-your-own-box products.');
    }
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError(null);

    const cleanedPhone = customerPhone.replace(/\D/g, '');
    const cleanedPincode = customerPincode.replace(/\D/g, '');
    if (cleanedPhone.length !== 10) {
      setPaymentError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (cleanedPincode.length !== 6) {
      setPaymentError('Please enter a valid 6-digit pincode.');
      return;
    }

    setIsCreatingPayment(true);
    try {
      const response = await fetch('/api/watchpay/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: cleanedPhone,
          customerPincode: cleanedPincode,
          customerAddress: customerAddress.trim(),
          boxCount: cartBoxes.length,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.success || typeof data?.payment_url !== 'string') {
        setPaymentError(data?.error || 'Could not initialize WatchPay payment. Please try again.');
        setIsCreatingPayment(false);
        return;
      }

      if (!isValidHttpsPaymentUrl(data.payment_url)) {
        setPaymentError('Invalid payment URL returned by gateway.');
        setIsCreatingPayment(false);
        return;
      }

      setOrderId(data.merchant_order_no || '');
      setPaidAmount(data.amount || rawTotal.toFixed(2));
      setPaymentUrl(data.payment_url);
      setCheckoutStep('redirecting');
      onClearCart();

      // Open WatchPay safely: inside an iframe, WatchPay sends X-Frame-Options: SAMEORIGIN,
      // so open in a new tab via anchor click; when top-level, redirect directly in the same tab.
      const isInIframe = (() => {
        try {
          return window.self !== window.top;
        } catch {
          return true;
        }
      })();

      if (isInIframe) {
        const link = document.createElement('a');
        link.href = data.payment_url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        window.location.assign(data.payment_url);
      }
    } catch {
      setPaymentError('Network error while connecting to WatchPay. Please try again.');
    } finally {
      setIsCreatingPayment(false);
    }
  };

  const handleCloseAll = () => {
    if (checkoutStep === 'redirecting') {
      setCheckoutStep('cart');
      setPaymentUrl(null);
    }
    setPaymentError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]">
      <div
        className="w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
      >
        {/* Top Green Header (exact match to 02:08) */}
        <div className="bg-[#5FD068] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {checkoutStep === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setPaymentError(null);
                  setCheckoutStep('cart');
                }}
                className="p-1 -ml-1 rounded-lg hover:bg-white/15 cursor-pointer"
                aria-label="Back to cart"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="text-[20px] font-bold tracking-tight">
              {checkoutStep === 'cart'
                ? 'Shopping Cart'
                : checkoutStep === 'checkout'
                  ? 'Express Checkout'
                  : 'WatchPay Checkout'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseAll}
            className="p-1 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Close Shopping Cart"
          >
            <X className="w-6 h-6 stroke-[2.2]" />
          </button>
        </div>

        {/* WATCHPAY REDIRECT VIEW */}
        {checkoutStep === 'redirecting' && paymentUrl ? (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-[#E2FDE2] text-[#1EA86E] flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-extrabold text-[#111827]">
              WatchPay Payment Link Ready
            </h3>
            <p className="text-sm text-gray-600 mt-1.5">
              Order <strong className="text-[#0B5D36] tabular-nums">{orderId}</strong> for{' '}
              <strong className="tabular-nums">Rs {paidAmount}/-</strong> has been created.
              Click below if WatchPay did not open automatically.
            </p>

            <a
              href={paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 w-full h-12 rounded-xl bg-[#5FD068] hover:bg-[#4EC057] text-white font-extrabold text-base flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>Pay Now on WatchPay</span>
              <ExternalLink className="w-4.5 h-4.5" />
            </a>
          </div>
        ) : checkoutStep === 'checkout' ? (
          /* EXPRESS CHECKOUT VIEW */
          <form onSubmit={handleConfirmOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="bg-[#F4FDF5] border border-[#C6F2C9] rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#0B5D36]">
                    {cartBoxes.length} Personalised Gift Box-5 + Free Diet Plan
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">Free Express Shipping included</p>
                </div>
                <span className="text-lg font-extrabold text-[#111827] tabular-nums">
                  Rs {rawTotal.toLocaleString('en-IN')}/-
                </span>
              </div>

              {paymentError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{paymentError}</span>
                </div>
              )}

              <div className="space-y-3">
                <h3 className="font-bold text-sm text-gray-900">Delivery Details</h3>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name</label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full h-10.5 px-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#5FD068]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Mobile Number
                    </label>
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit mobile"
                      className="w-full h-10.5 px-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#5FD068] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Pincode</label>
                    <input
                      required
                      type="text"
                      maxLength={6}
                      value={customerPincode}
                      onChange={(e) => setCustomerPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 400012"
                      className="w-full h-10.5 px-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#5FD068] tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Full Address
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="House / Flat no., Street, Landmark, City"
                    className="w-full p-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#5FD068]"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <h3 className="font-bold text-sm text-gray-900">Payment Gateway</h3>
                <div className="flex items-center justify-between p-3.5 rounded-xl border-2 border-[#5FD068] bg-[#F2FDF3]">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#1EA86E] shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-gray-900">WatchPay Instant UPI / Payin</p>
                      <p className="text-xs text-[#16A34A] font-semibold">
                        GPay · PhonePe · Paytm · All UPI Apps
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-[#0B5D36] tabular-nums">
                    Rs {rawTotal.toLocaleString('en-IN')}/-
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 bg-white">
              <button
                type="submit"
                disabled={isCreatingPayment}
                className="w-full h-12 rounded-xl bg-[#5FD068] hover:bg-[#4EC057] disabled:opacity-70 text-white font-extrabold text-base tracking-wide cursor-pointer flex items-center justify-center gap-2 transition-colors"
              >
                {isCreatingPayment ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Opening WatchPay...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" />
                    <span>CONFIRM ORDER · Rs {rawTotal.toLocaleString('en-IN')}/-</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* EXACT SHOPPING CART BODY FROM VIDEO (02:08 - 02:23) */
          <>
            <div className="flex-1 overflow-y-auto bg-white">
              {cartBoxes.length === 0 ? (
                <div className="py-16 px-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#EBFCEB] text-[#1EA86E] flex items-center justify-center mx-auto mb-4">
                    <Gift className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Your cart is empty</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Select any 5 PLIX products for ₹{BOX_PRICE} and click Update Box to fill your cart!
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 px-6 py-2.5 rounded-lg bg-[#5FD068] hover:bg-[#4EC057] text-white font-bold text-sm cursor-pointer"
                  >
                    Build Your 5-in-1 Box
                  </button>
                </div>
              ) : (
                <div className="pb-6">
                  {/* Top Freebie Milestone Progress Area */}
                  <div className="bg-[#F4FDF4] px-4 pt-5 pb-4 border-b border-gray-100">
                    {/* Progress track with 2 gift nodes */}
                    <div className="relative h-2.5 bg-[#D6F5D8] rounded-full mb-5 mx-2">
                      <div
                        className="h-full bg-[#5FD068] rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                      {/* Milestone 1: 2 Freebies */}
                      <div className="absolute top-1/2 -translate-y-1/2 left-[46%] w-7 h-7 rounded-full bg-[#5FD068] text-white flex items-center justify-center shadow-xs border-2 border-white">
                        <Gift className="w-3.5 h-3.5" />
                      </div>
                      {/* Milestone 2: 5 Freebies */}
                      <div
                        className={`absolute top-1/2 -translate-y-1/2 right-0 w-7 h-7 rounded-full flex items-center justify-center shadow-xs border-2 border-white ${
                          amountFor5Freebies === 0
                            ? 'bg-[#5FD068] text-white'
                            : 'bg-[#A7E6AC] text-white'
                        }`}
                      >
                        <Gift className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Bullet points matching 02:11 */}
                    <ul className="space-y-1.5 text-[13.5px] leading-snug mb-4">
                      <li className="flex items-start gap-2">
                        <span className="text-[#E11D48] font-bold mt-0.5">•</span>
                        <span>
                          You just unlocked{' '}
                          <span className="text-[#22A855] font-semibold">2 Freebie</span>
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#E11D48] font-bold mt-0.5">•</span>
                        <span>
                          {amountFor5Freebies > 0 ? (
                            <>
                              Add Products worth{' '}
                              <strong className="font-bold text-[#141414]">
                                ₹{amountFor5Freebies}
                              </strong>{' '}
                              more to get{' '}
                              <span className="text-[#22A855] font-semibold">Get 5 Freebies</span>
                            </>
                          ) : (
                            <span className="text-[#22A855] font-semibold">
                              You unlocked all 5 Winter Wellness Freebies!
                            </span>
                          )}
                        </span>
                      </li>
                    </ul>

                    {/* SNOW dashed coupon box + Apply button */}
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-11 rounded-lg border-[1.5px] border-dashed border-[#5FD068] bg-white flex items-center justify-center font-extrabold text-[15px] tracking-wider text-[#141414]">
                        SNOW
                      </div>
                      <button
                        type="button"
                        onClick={handleApplySnow}
                        className={`w-32 h-11 rounded-lg font-bold text-sm transition-colors cursor-pointer ${
                          snowApplied
                            ? 'bg-[#1EA86E] text-white'
                            : 'bg-[#8E8E8E] hover:bg-[#737373] text-white'
                        }`}
                      >
                        {snowApplied ? 'Applied ✓' : 'Apply'}
                      </button>
                    </div>
                  </div>

                  {/* Winter Wellness Exact Banner Image */}
                  <div className="w-full my-3">
                    <img
                      src="/images/winter_wellness.jpg"
                      alt="Winter Wellness Begins Here - Get Exciting Free Gifts on orders Rs.999+"
                      className="w-full h-auto block"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Product Summary Section */}
                  <div className="px-4 pt-2">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="text-[19px] font-extrabold italic text-[#141414]">
                        Product Summary
                      </h3>
                      <span className="inline-flex items-center gap-1.5 bg-[#0B5D36] text-white text-[12px] font-bold px-2.5 py-1 rounded-md tabular-nums">
                        <Gift className="w-3.5 h-3.5 text-[#F7E644]" />
                        Total Savings: ₹{totalSavings.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {/* Personalised Gift box-5 Card(s) */}
                    <div className="space-y-3">
                      {cartBoxes.map((box) => {
                        const offPercent = Math.round(((box.mrp - box.price) / box.mrp) * 100);
                        return (
                          <div
                            key={box.id}
                            className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
                          >
                            <div className="flex items-start justify-between gap-3 mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-16 rounded-xl bg-[#FFFDF0] border border-[#F7E644]/50 flex items-center justify-center shrink-0">
                                  <Gift className="w-10 h-10 text-[#F4D03F] fill-[#FCE762]" />
                                </div>
                                <h4 className="text-[15.5px] font-semibold text-[#1F1F1F]">
                                  Personalised Gift box-5
                                </h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveBox(box.id)}
                                className="p-1.5 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                                aria-label="Remove box from cart"
                              >
                                <Trash2 className="w-4.5 h-4.5" />
                              </button>
                            </div>

                            {/* Item 1..5 list */}
                            <div className="space-y-2 text-[13px] text-[#333333] border-b border-gray-100 pb-3">
                              {box.items.map((item, idx) => (
                                <div key={`${box.id}-${idx}`} className="flex items-start gap-3">
                                  <span className="font-semibold text-[#111111] shrink-0 w-12">
                                    Item {idx + 1}
                                  </span>
                                  <span className="text-[#4B5563] leading-snug">
                                    {item.fullName}
                                  </span>
                                </div>
                              ))}
                            </div>

                            {/* Box Price Row */}
                            <div className="flex items-center justify-end gap-2.5 pt-3 tabular-nums">
                              <span className="text-[14px] text-gray-500 line-through font-medium">
                                ₹{box.mrp.toLocaleString('en-IN')}
                              </span>
                              <span className="text-[16px] font-extrabold text-[#141414]">
                                ₹{box.price.toLocaleString('en-IN')}
                              </span>
                              <span className="bg-[#DCFCE7] text-[#15803D] text-[11px] font-extrabold px-2 py-0.5 rounded">
                                {offPercent}% OFF
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Free Personalised Diet Plan Card (exact match to 02:16) */}
                    <div className="mt-3 rounded-xl border border-[#5FD068] bg-white p-3.5 flex items-center gap-3.5">
                      <img
                        src="/images/diet_plan.jpg"
                        alt="Personalised Diet plan"
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-lg object-cover shrink-0 border border-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[15.5px] font-semibold text-[#1F1F1F]">
                          Personalised Diet plan
                        </h4>
                        <div className="flex items-center flex-wrap gap-2 mt-3">
                          <span className="bg-[#DCFCE7] text-[#15803D] text-[11px] font-extrabold px-2 py-0.5 rounded">
                            100% OFF
                          </span>
                          <span className="text-[14.5px] font-extrabold text-[#111111]">FREE</span>
                          <span className="text-[13px] text-gray-400 line-through tabular-nums">
                            ₹1,000
                          </span>
                          <span className="ml-auto text-[13px] font-bold text-[#141414] bg-gray-100 px-2.5 py-0.5 rounded">
                            QTY: {cartBoxes.length}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* PLIX Buy Now Pay Later / Snapmint Strip (exact match to 02:17) */}
                    <div className="mt-3 rounded-xl border border-gray-200 bg-white px-3 py-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-[#4CC056] text-white flex flex-col items-center justify-center shrink-0 leading-none p-1 text-center">
                          <span className="text-[7px] font-bold uppercase">Buy Now</span>
                          <span className="text-[10px] font-black tracking-tight">PLIX</span>
                          <span className="text-[7px] font-bold">Pay Later</span>
                        </div>
                        <p className="text-[11.5px] text-[#333333] leading-snug">
                          or Pay <strong>₹0</strong> now &amp; rest later at 0% EMI on{' '}
                          <strong className="text-[#0B5D36]">UPI</strong> by{' '}
                          <strong className="text-[#16A34A]">snapmint</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCheckoutStep('checkout')}
                        className="shrink-0 bg-[#4CC056] hover:bg-[#3EA947] text-white text-[10.5px] font-extrabold px-2.5 py-1.5 rounded-full whitespace-nowrap cursor-pointer"
                      >
                        BUY ON EMI &gt;
                      </button>
                    </div>

                    {/* Congratulations Banner (exact match to 02:17) */}
                    <div className="mt-3 rounded-xl bg-[#FDF9E7] border border-[#F3E5AB] p-3.5 flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#F7E644] text-[#0B5D36] flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h4 className="text-[15.5px] font-bold text-[#1A1A1A]">
                          Congratulations!
                        </h4>
                        <p className="text-[13px] text-[#374151] leading-snug mt-0.5">
                          You have unlocked upto <strong>60% Off</strong> on our{' '}
                          <strong>Singles</strong> with this purchase. Grab them now!
                        </p>
                      </div>
                    </div>

                    {/* Offers and Coupons Section (exact match to 02:19-02:23) */}
                    <div className="mt-5 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-[17px] font-extrabold text-[#1A1A1A]">
                          Offers and Coupons
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowOffersList(!showOffersList)}
                          className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#22A855] hover:underline cursor-pointer"
                        >
                          <Tag className="w-3.5 h-3.5" />
                          <span>3 Offers</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      {showOffersList && (
                        <div className="mb-3 space-y-2 bg-[#F8FDF8] border border-[#D4F4D6] rounded-xl p-3 text-xs">
                          {[
                            { code: 'SNOW', desc: 'Get 2 Freebies on orders ₹999+' },
                            { code: 'SNOW1', desc: 'Get 5 Freebies on orders ₹1499+' },
                            { code: 'SNOW2', desc: 'Get 7 Freebies on orders ₹1999+' },
                          ].map((offer) => (
                            <div
                              key={offer.code}
                              className="flex items-center justify-between gap-2"
                            >
                              <div>
                                <span className="font-extrabold text-[#0B5D36]">
                                  {offer.code}
                                </span>
                                <span className="text-gray-600 ml-2">{offer.desc}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setCouponInput(offer.code)}
                                className="text-[#1EA86E] font-bold hover:underline cursor-pointer"
                              >
                                Use
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <form onSubmit={handleApplyCustomCoupon} className="flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Enter Coupon Code"
                          className="flex-1 h-11 px-3.5 rounded-lg bg-[#E5E7EB]/80 text-sm text-[#1F1F1F] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#5FD068]"
                        />
                        <button
                          type="submit"
                          className="px-4 h-11 rounded-lg bg-[#E5E7EB]/80 hover:bg-[#D1D5DB] text-[#6B7280] font-bold text-xs tracking-wider uppercase cursor-pointer transition-colors"
                        >
                          APPLY
                        </button>
                      </form>

                      {couponMessage && (
                        <p className="mt-2 text-xs font-semibold text-[#15803D] bg-[#ECFDF5] px-3 py-1.5 rounded-lg">
                          {couponMessage}
                        </p>
                      )}

                      <p className="mt-2.5 text-[12px] italic font-medium text-[#374151]">
                        *Coupon codes are not applicable with build-your-own-box products*
                      </p>

                      {/* Exact Bulleted Terms from 02:20 */}
                      <ul className="mt-3 space-y-1.5 text-[12px] text-[#4B5563] list-disc pl-4 leading-relaxed">
                        <li>This offer cannot be clubbed with other offers</li>
                        <li>Offer is not applicable on Strength/Evolve Protein &amp; select bundles</li>
                        <li>Offer is not applicable on Build Your Own Box</li>
                        <li>Offer is not applicable on Quiz Bundles</li>
                        <li>Free Shipping on orders above Rs. 599</li>
                        <li>Enjoy your Cashback within 15 days of downloading the app</li>
                        <li>
                          Prepaid discount cannot be combined with wallet payments or membership
                          benefits
                        </li>
                        <li>
                          Please share the Open Box video for raising any concern regarding Missing
                          / Damaged / Expired or Wrong products received.
                        </li>
                        <li>Use code SNOW to get 2 Freebies. Valid on order value of Rs. 999+</li>
                        <li>Use code SNOW1 to get 5 Freebies. Valid on order value of Rs. 1499+</li>
                        <li>Use code SNOW2 to get 7 Freebies. Valid on order value of Rs. 1999+</li>
                      </ul>
                    </div>

                    {/* Payment Summary Accordion (exact match to 02:21) */}
                    <div className="mt-5 pt-4 border-t border-gray-200">
                      <button
                        type="button"
                        onClick={() => setShowPaymentSummary(!showPaymentSummary)}
                        className="w-full flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="text-[17px] font-extrabold text-[#1A1A1A]">
                          Payment Summary
                        </span>
                        {showPaymentSummary ? (
                          <Minus className="w-5 h-5 text-[#1EA86E]" />
                        ) : (
                          <Plus className="w-5 h-5 text-[#1EA86E]" />
                        )}
                      </button>

                      <div className="mt-2 inline-block bg-[#ECFDF5] text-[#15803D] text-[12px] font-semibold px-2.5 py-1 rounded">
                        Additional Discounts on Prepaid orders
                      </div>

                      {showPaymentSummary && (
                        <div className="mt-3 space-y-2 text-[13px] text-gray-700 bg-gray-50 rounded-xl p-3.5 tabular-nums">
                          <div className="flex justify-between">
                            <span>Total MRP</span>
                            <span>₹{(boxesMrp + dietPlanValue).toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex justify-between text-[#16A34A] font-semibold">
                            <span>Box &amp; Freebie Discount</span>
                            <span>−₹{totalSavings.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Shipping</span>
                            <span className="text-[#16A34A] font-semibold">FREE</span>
                          </div>
                          <div className="flex justify-between font-extrabold text-[#111827] border-t border-gray-200 pt-2">
                            <span>Estimated Total</span>
                            <span>Rs {rawTotal.toLocaleString('en-IN')}/-</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Bottom Cart Footer (exact match to 02:11 - 02:23) */}
            {cartBoxes.length > 0 && (
              <div className="shrink-0 bg-white border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
                {/* Light Green Freebie Nudge Ribbon */}
                <div className="bg-[#DCFCE7] text-[#14532D] text-[12px] font-medium text-center py-1.5 px-3">
                  {amountFor5Freebies > 0 ? (
                    <>
                      Add Products worth <strong>₹{amountFor5Freebies}</strong> more to get{' '}
                      <strong className="text-[#15803D]">Get 5 Freebies</strong>
                    </>
                  ) : (
                    <strong className="text-[#15803D]">
                      5 Freebies unlocked with your Winter Wellness order!
                    </strong>
                  )}
                </div>

                {/* Total + Free Shipping Row */}
                <div className="px-4 pt-2.5 pb-2 flex items-center justify-between">
                  <div className="text-[16px] text-[#1A1A1A] tabular-nums">
                    <span className="font-normal text-[#4B5563]">Total: </span>
                    <span className="font-extrabold">Rs {rawTotal.toLocaleString('en-IN')}/-</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 bg-[#DCFCE7] text-[#15803D] text-[12px] font-bold px-2.5 py-1 rounded-full">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Free Shipping</span>
                  </div>
                </div>

                {/* PLACE ORDER Green CTA with "Extra 10% Off on Prepaid*" badge */}
                <div className="px-4 pb-3.5 pt-1 relative">
                  <div className="inline-block bg-[#111111] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-t-md ml-3 -mb-0.5 relative z-10">
                    Extra 10% Off on Prepaid*
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('checkout')}
                    className="w-full h-12 rounded-xl bg-[#5FD068] hover:bg-[#4EC057] text-white font-extrabold text-[16px] tracking-wide px-4 flex items-center justify-between cursor-pointer transition-colors shadow-sm active:scale-[0.99]"
                  >
                    <span>PLACE ORDER</span>
                    <span className="inline-flex items-center gap-1.5 bg-white/95 text-[#111827] text-[10px] font-extrabold px-2 py-1 rounded-md">
                      <span className="text-[#2563EB]">GPay</span>
                      <span className="text-[#7C3AED]">Pe</span>
                      <span className="text-[#0284C7]">UPI</span>
                    </span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
