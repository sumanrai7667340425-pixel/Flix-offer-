import React, { useState } from 'react';
import { Info, Plus, X } from 'lucide-react';
import { Product } from '../data/products';

interface ProductCardProps {
  product: Product;
  isInBox: boolean;
  onToggleBox: (product: Product) => void;
  onLearnMore: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isInBox,
  onToggleBox,
  onLearnMore,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="bg-white rounded-2xl border border-[#ECECEC] shadow-[0_1px_4px_rgba(0,0,0,0.03)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.07)] transition-all duration-200 flex flex-col overflow-hidden p-2.5">
      {/* Product Photo */}
      <button
        type="button"
        onClick={() => onLearnMore(product)}
        className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#F7F9F7] block cursor-pointer group"
        aria-label={`View details for ${product.fullName}`}
      >
        {!imgFailed ? (
          <img
            src={product.image}
            alt={product.fullName}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#E2FDE2] to-[#C8F5CC] text-[#0B5D36] text-center">
            <span className="font-extrabold text-lg tracking-tight">PLIX</span>
            <span className="text-xs mt-1 font-medium line-clamp-2">{product.title}</span>
          </div>
        )}
      </button>

      {/* Product Info */}
      <div className="pt-2.5 px-1 flex-1 flex flex-col justify-between">
        <button
          type="button"
          onClick={() => onLearnMore(product)}
          className="text-center text-[14px] sm:text-[15px] font-medium text-[#1F1F1F] leading-[1.32] min-h-[38px] line-clamp-2 hover:text-[#0B5D36] transition-colors cursor-pointer"
        >
          {product.title}
        </button>

        {/* Price + Learn Row */}
        <div className="flex items-center justify-between mt-2.5 mb-2.5 px-0.5">
          <span className="text-[15.5px] sm:text-[16px] font-bold text-[#141414] tabular-nums">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          <button
            type="button"
            onClick={() => onLearnMore(product)}
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#6B7280] hover:text-[#0B5D36] transition-colors cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 stroke-[1.9]" />
            <span className="underline underline-offset-2 decoration-[#9CA3AF]">Learn</span>
          </button>
        </div>

        {/* + ADD TO BOX / X REMOVE FROM BOX CTA */}
        <button
          type="button"
          onClick={() => onToggleBox(product)}
          className={`w-full min-h-[40px] px-2 py-2 rounded-lg font-bold text-[12px] sm:text-[12.5px] tracking-wide uppercase flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer active:scale-[0.98] ${
            isInBox
              ? 'bg-[#5FD068] text-white shadow-inner ring-2 ring-[#1EA86E]/40'
              : 'bg-[#5FD068] hover:bg-[#4EC057] text-white'
          }`}
        >
          {isInBox ? (
            <>
              <X className="w-4 h-4 stroke-[2.6] shrink-0" />
              <span className="leading-tight">REMOVE FROM BOX</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 stroke-[2.6] shrink-0" />
              <span className="whitespace-nowrap">ADD TO BOX</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
