import React, { useState } from 'react';
import { Plus, Minus, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { FAQS, ProductCategory } from '../data/products';
import { PlixLogo } from './PlixLogo';

interface FaqAndFooterProps {
  onSelectConcern: (category: ProductCategory | 'All') => void;
  onOpenTrack: () => void;
  onOpenAccount: () => void;
}

export const FaqAndFooter: React.FC<FaqAndFooterProps> = ({
  onSelectConcern,
  onOpenTrack,
  onOpenAccount,
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showNewsletterInput, setShowNewsletterInput] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div className="w-full">
      {/* FAQs Section (exact match to 01:36 - 01:38) */}
      <section className="max-w-5xl mx-auto px-4 pt-10 pb-12">
        <h2 className="text-[28px] sm:text-[32px] font-extrabold italic text-[#0B5D36] mb-5">
          FAQs
        </h2>

        <div className="divide-y divide-gray-200 border-t border-b border-gray-200">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                  aria-expanded={isOpen}
                >
                  <span className="text-[15.5px] sm:text-[17px] font-medium text-[#1F2937] group-hover:text-[#0B5D36] transition-colors leading-snug">
                    {faq.question}
                  </span>
                  <span className="w-9 h-9 rounded-full bg-[#5FD068] text-white flex items-center justify-center shrink-0 transition-transform">
                    {isOpen ? (
                      <Minus className="w-5 h-5 stroke-[2.5]" />
                    ) : (
                      <Plus className="w-5 h-5 stroke-[2.5]" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-3 pr-10 text-[14px] text-[#4B5563] leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Pre-Footer Mint Banner (exact match to 01:35 & 01:39) */}
      <section className="relative overflow-hidden bg-[#DDFCE0] py-12 px-4 text-center">
        {/* Playful colorful organic shapes peeking at bottom corners */}
        <div
          aria-hidden="true"
          className="absolute -bottom-8 -left-4 w-24 h-20 rounded-full bg-[#4EA4E8] rotate-12 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-2 right-0 w-10 h-14 rounded-l-full bg-[#F472B6] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-7 right-14 w-16 h-12 rounded-full bg-[#F7E644] pointer-events-none"
        />

        <div className="relative z-10 max-w-xl mx-auto">
          <p className="text-[17px] sm:text-[19px] font-medium text-[#0B5D36] mb-3">
            Hey, you made it to the end of the page!
          </p>
          <p className="text-[24px] sm:text-[30px] font-extrabold italic text-[#0B5D36] leading-tight">
            Don&apos;t forget to
            <br />
            Take care, have fun!
          </p>
        </div>
      </section>

      {/* Main Dark Forest Green Footer (exact match to 01:33 - 01:42) */}
      <footer className="bg-[#0B5D36] text-white pb-40 sm:pb-44">
        <div className="max-w-5xl mx-auto px-5 pt-8 pb-6">
          {/* Top Logo + Stalk Our Socials */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/15">
            <PlixLogo className="h-9 sm:h-10" color="#FFFFFF" />

            <div className="flex flex-col items-end">
              <span className="text-[13.5px] font-bold tracking-tight mb-2">
                Stalk Our Socials
              </span>
              <div className="flex items-center gap-2.5">
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label="PLIX Instagram"
                  className="w-8 h-8 rounded-full bg-[#5FD068] hover:bg-[#4EC057] text-[#0B5D36] flex items-center justify-center transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                  </svg>
                </a>
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label="PLIX YouTube"
                  className="w-8 h-8 rounded-full bg-[#5FD068] hover:bg-[#4EC057] text-[#0B5D36] flex items-center justify-center transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                  </svg>
                </a>
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label="PLIX LinkedIn"
                  className="w-8 h-8 rounded-full bg-[#5FD068] hover:bg-[#4EC057] text-[#0B5D36] flex items-center justify-center transition-colors font-extrabold text-xs"
                >
                  in
                </a>
              </div>
            </div>
          </div>

          {/* Exact Verbatim Company Details (01:33) */}
          <div className="pt-5 text-[13px] text-white/90 leading-relaxed space-y-1.5">
            <p className="font-semibold text-white">
              Company Name: SATIYA NUTRACEUTICALS PRIVATE LIMITED CIN: U74999MH2020PTC337674
            </p>
            <p>
              Corporate office address: A Wing, 14th Flr, Unit No 1/4/5, A Block Tradelink, Kamala
              Mills Compound, Senapati Bapat Marg, Lower Parel(W), Mumbai, Maharashtra, India,
              400012.
            </p>
            <p>
              Regd office: BUILDING NO B3/ 2C, ASMEETA TEXTILE PARK KONGAON, KALYAN-BHIWANDI ROAD,
              BHIWANDI, Thane, Maharashtra, India, 421311.
            </p>
            <p>Email: hello@plixlife.com</p>
          </div>

          {/* Newsletter Sign Up Block (01:33 - 01:34) */}
          <div className="mt-7 mb-8 text-center max-w-md mx-auto">
            <h3 className="text-[20px] font-medium text-white leading-snug mb-4">
              Sign up for exclusive deals and offers
            </h3>

            {subscribed ? (
              <div className="inline-flex items-center gap-2 bg-[#5FD068]/20 border border-[#5FD068] text-[#DCFCE7] px-4 py-2.5 rounded-lg text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#5FD068]" />
                <span>You&apos;re subscribed to exclusive PLIX offers!</span>
              </div>
            ) : showNewsletterInput ? (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 h-12 px-3.5 rounded-lg bg-white text-gray-900 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-5 h-12 rounded-lg bg-[#5FD068] hover:bg-[#4EC057] text-white font-bold text-sm uppercase tracking-wide cursor-pointer"
                >
                  JOIN
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowNewsletterInput(true)}
                className="w-full h-12 rounded-lg bg-[#5FD068] hover:bg-[#4EC057] text-white font-bold text-[15px] tracking-wide uppercase transition-colors cursor-pointer"
              >
                SIGN UP
              </button>
            )}
            <p className="mt-3 text-[12px] text-white/80">
              By signing up, you agree to our{' '}
              <span className="underline">Privacy Policy</span>
            </p>
          </div>

          {/* Multi-Column Links Grid (exact match to 01:34 & 01:40) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-8 text-[13.5px]">
            {/* Concerns */}
            <div>
              <h4 className="text-[16px] font-bold text-white mb-3">Concerns</h4>
              <ul className="space-y-2 text-[#A7F3C0]">
                {(
                  [
                    ['Weight', 'Weight'],
                    ['Skin', 'Skin'],
                    ['Daily Wellbeing', 'Daily Wellbeing'],
                    ['Performance', 'Performance'],
                    ['Hair', 'Hair'],
                  ] as const
                ).map(([label, cat]) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConcern(cat);
                        document
                          .getElementById('box-catalog')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="hover:text-white transition-colors cursor-pointer text-left"
                    >
                      {label}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={onOpenTrack}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Report An Error
                  </button>
                </li>
              </ul>
            </div>

            {/* Connect */}
            <div>
              <h4 className="text-[16px] font-bold text-white mb-3">Connect</h4>
              <ul className="space-y-2 text-[#A7F3C0]">
                <li>
                  <a href="mailto:hello@plixlife.com" className="hover:text-white transition-colors">
                    Customer Care Details
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenTrack}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Chat with us on Whatsapp
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenTrack}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Track your order
                  </button>
                </li>
                <li>
                  <a href="mailto:hello@plixlife.com" className="hover:text-white transition-colors">
                    Bugs &amp; Suggestion
                  </a>
                </li>
                <li>
                  <a href="mailto:hello@plixlife.com" className="hover:text-white transition-colors">
                    Career
                  </a>
                </li>
              </ul>
            </div>

            {/* Learn */}
            <div>
              <h4 className="text-[16px] font-bold text-white mb-3">Learn</h4>
              <ul className="space-y-2 text-[#A7F3C0]">
                {[
                  'Blog',
                  'Our Story',
                  'Personal Guidance',
                  'Cashback',
                  'Clean Label Project',
                  'Pledge A Tree',
                  'Patch Test Guide',
                  'Press',
                  'Sitemap',
                ].map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                      className="hover:text-white transition-colors cursor-pointer text-left"
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal & My Account */}
            <div>
              <h4 className="text-[16px] font-bold text-white mb-3">Legal</h4>
              <ul className="space-y-2 text-[#A7F3C0]">
                <li>Refund &amp; Cancellation</li>
                <li>Privacy Policy</li>
                <li>Terms &amp; Conditions</li>
                <li className="pt-1 text-white/95">hello@plixlife.com</li>
                <li className="text-white/95 tabular-nums">+91 93218 60981</li>
                <li className="text-white/80 text-[12.5px]">
                  Monday to Friday - 10:00 am to 7:00 pm
                </li>
                <li className="text-white/80 text-[12.5px]">Saturday &amp; Sunday - Closed</li>
              </ul>

              <div className="mt-6">
                <h4 className="text-[16px] font-bold text-white mb-2">My Account</h4>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="inline-flex items-center gap-1.5 text-[#A7F3C0] hover:text-white font-medium cursor-pointer"
                >
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bright Yellow Scrolling Marquee Strip (exact match to 01:41 - 01:42) */}
        <div className="bg-[#F7E644] text-[#0B5D36] py-2.5 overflow-hidden my-4">
          <div className="animate-marquee whitespace-nowrap font-extrabold italic text-[14px] sm:text-[15px] tracking-wide">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="inline-flex items-center mx-4 gap-5">
                <span>✶ Plant-Based</span>
                <span>✶ Gluten Free</span>
                <span>✶ Non-GMO</span>
                <span>✶ Cruelty Free</span>
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Payment & Trust Badges (exact match to 01:42) */}
        <div className="max-w-5xl mx-auto px-5 pt-3 pb-4 text-center">
          <div className="inline-flex items-center gap-1.5 text-[12.5px] text-white/90 font-medium mb-3">
            <ShieldCheck className="w-4 h-4 text-[#5FD068]" />
            <span>Safe &amp; Secure Payment Processing</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            {['airtel', 'VISA', 'RuPay', 'GPay', 'Paytm', 'Mastercard', 'Maestro', 'AMEX'].map(
              (brand) => (
                <span
                  key={brand}
                  className="bg-white text-[#141414] text-[10.5px] font-extrabold px-2.5 py-1 rounded shadow-xs tracking-tight"
                >
                  {brand}
                </span>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-[11.5px] text-white/80 pt-3 border-t border-white/10">
            <span>© Plix The Plant Fix</span>
            <span className="font-semibold">Affiliated</span>
            <span className="font-extrabold italic tracking-wide text-white">fssai</span>
            <span>Clean Label Certified</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
