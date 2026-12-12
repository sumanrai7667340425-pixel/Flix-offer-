import React, { useEffect, useState } from 'react';
import { Menu, Truck, User, ShoppingCart, Search, X } from 'lucide-react';
import { PlixLogo } from './PlixLogo';
import { SEARCH_PLACEHOLDERS } from '../data/products';

interface HeaderProps {
  activeBrand: 'plix' | 'kids';
  onBrandChange: (brand: 'plix' | 'kids') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenMenu: () => void;
  onOpenTrack: () => void;
  onOpenAccount: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeBrand,
  onBrandChange,
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  onOpenMenu,
  onOpenTrack,
  onOpenAccount,
}) => {
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Typewriter cycling search placeholder matching 00:00-00:04 in the video
  useEffect(() => {
    const fullText = SEARCH_PLACEHOLDERS[placeholderIndex];
    const speed = isDeleting ? 35 : 70;

    const timer = setTimeout(() => {
      if (!isDeleting && typedText.length < fullText.length) {
        setTypedText(fullText.slice(0, typedText.length + 1));
      } else if (!isDeleting && typedText.length === fullText.length) {
        setTimeout(() => setIsDeleting(true), 1200);
      } else if (isDeleting && typedText.length > 'Search for '.length) {
        setTypedText(typedText.slice(0, -1));
      } else if (isDeleting && typedText.length <= 'Search for '.length) {
        setIsDeleting(false);
        setPlaceholderIndex((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, placeholderIndex]);

  return (
    <div className="w-full sticky top-0 z-40 shadow-sm">
      {/* Top Brand Switcher Row: PLIX | PLIX kids (exact match to 00:00) */}
      <div className="bg-white px-3 py-1.5 border-b border-gray-100">
        <div className="max-w-5xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onBrandChange('plix')}
            className={`flex-1 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              activeBrand === 'plix'
                ? 'bg-[#57CD66] shadow-xs'
                : 'bg-[#E5E7EB] hover:bg-[#DBDDE2]'
            }`}
            aria-label="PLIX Main Store"
          >
            <PlixLogo
              className="h-6"
              color={activeBrand === 'plix' ? '#FFFFFF' : '#9CA3AF'}
            />
          </button>
          <button
            type="button"
            onClick={() => onBrandChange('kids')}
            className={`flex-1 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              activeBrand === 'kids'
                ? 'bg-[#57CD66] shadow-xs'
                : 'bg-[#E5E7EB] hover:bg-[#DBDDE2]'
            }`}
            aria-label="PLIX Kids Store"
          >
            <PlixLogo
              className="h-6"
              color={activeBrand === 'kids' ? '#FFFFFF' : '#9CA3AF'}
              kids
            />
          </button>
        </div>
      </div>

      {/* Main Vibrant Plix Green Header */}
      <header className="bg-[#5FD068] text-white">
        <div className="max-w-5xl mx-auto px-3.5 pt-2.5 pb-3">
          {/* Top Navigation Bar Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenMenu}
                className="p-1.5 -ml-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="w-6 h-6 stroke-[2.2]" />
              </button>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center"
              >
                <PlixLogo className="h-6 sm:h-7" color="#FFFFFF" kids={activeBrand === 'kids'} />
              </a>
            </div>

            <div className="flex items-center gap-3.5 sm:gap-5">
              <button
                type="button"
                onClick={onOpenTrack}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                aria-label="Track your order"
                title="Track your order"
              >
                <Truck className="w-6 h-6 stroke-[1.8]" />
              </button>
              <button
                type="button"
                onClick={onOpenAccount}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                aria-label="My Account"
                title="My Account"
              >
                <User className="w-6 h-6 stroke-[1.8]" />
              </button>
              <button
                type="button"
                onClick={onOpenCart}
                className="relative p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                aria-label="Open Shopping Cart"
                title="Shopping Cart"
              >
                <ShoppingCart className="w-6 h-6 stroke-[1.9]" />
                <span className="absolute -top-0.5 -right-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#141414] text-white text-[11px] font-bold flex items-center justify-center leading-none tabular-nums">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* White Search Input Row */}
          <div className="mt-2.5">
            <div className="relative flex items-center bg-white rounded-xl h-10.5 px-3 shadow-xs">
              <Search className="w-4.5 h-4.5 text-[#525252] shrink-0 mr-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={`${typedText || 'Search for Personal Care'} |`}
                className="w-full bg-transparent text-[#1A1A1A] placeholder:text-[#666666] text-sm font-medium focus:outline-none"
                aria-label="Search PLIX products"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
};
