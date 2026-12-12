import React from 'react';

interface HeroAndStepsProps {
  onCustomizeClick: () => void;
}

export const HeroAndSteps: React.FC<HeroAndStepsProps> = ({ onCustomizeClick }) => {
  return (
    <section id="top" className="w-full bg-white">
      {/* Exact Hero Banner with seamless Rs.499 Only text */}
      <div className="w-full bg-[#FED59D]">
        <div className="max-w-[540px] sm:max-w-[600px] mx-auto relative overflow-hidden">
          <div
            onClick={onCustomizeClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCustomizeClick();
              }
            }}
            className="relative w-full aspect-[720/628] cursor-pointer group"
            aria-label="Build your dream box today! Get any 5 plix products for Rs.499 Only! Customize Now"
          >
            <img
              src="/images/hero_banner.jpg"
              alt="Build your dream box today! Get any 5 plix products for Rs.499 Only! Customize Now"
              className="w-full h-full object-cover object-center block"
              referrerPolicy="no-referrer"
            />
            {/* Seamless Rs.499 text placed over the exact patched banner slot */}
            <div
              className="absolute left-[3.9%] top-[23.6%] w-[51%] pointer-events-none select-none"
              style={{ containerType: 'inline-size' }}
            >
              <p className="text-[#141414] font-medium leading-[1.22] tracking-[-0.015em] text-[clamp(14px,3.9vw,23px)] sm:text-[22px]">
                Get any 5 plix products
                <br />
                for Rs.499 Only!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Exact "How to shop" Band + "499 me 5 products" right beside it */}
      <div className="w-full">
        <div className="bg-[#1EA86E] text-white">
          <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-[19px] sm:text-xl font-bold tracking-tight">
                How to shop
              </h2>
              <span className="text-[15px] sm:text-[17px] font-extrabold text-[#FFF099] tracking-tight">
                · 499 me 5 products
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white border-b border-gray-100">
          <div className="max-w-5xl mx-auto px-4 py-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3.5 items-start">
              {/* Step 1 */}
              <div className="flex items-start gap-2">
                <span className="inline-flex items-center justify-center shrink-0 text-[15px] font-extrabold text-[#111827] leading-tight px-1 rounded bg-[#FFF099]/80">
                  1.
                </span>
                <p className="text-[12.5px] sm:text-[13.5px] leading-snug text-[#262626] font-medium">
                  Choose &amp; add 5 items to your box
                </p>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-2">
                <span className="inline-flex items-center justify-center shrink-0 text-[15px] font-extrabold text-[#111827] leading-tight px-1 rounded bg-[#FFF099]/80">
                  2.
                </span>
                <p className="text-[12.5px] sm:text-[13.5px] leading-snug text-[#262626] font-medium">
                  Open your cart &amp; checkout for only{' '}
                  <strong className="font-extrabold text-[#111111]">Rs.499</strong>
                </p>
              </div>

              {/* Step 3 */}
              <div className="col-span-2 sm:col-span-1 flex items-start gap-2">
                <span className="inline-flex items-center justify-center shrink-0 text-[15px] font-extrabold text-[#111827] leading-tight px-1 rounded bg-[#FFF099]/80">
                  3.
                </span>
                <p className="text-[12.5px] sm:text-[13.5px] leading-snug text-[#262626] font-medium">
                  No offers/coupons can be clubbed with Build Your Own Box
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
