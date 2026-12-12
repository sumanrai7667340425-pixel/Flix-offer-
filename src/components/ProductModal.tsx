import React from 'react';
import { X, Star, Plus, Check, Leaf, Sparkles } from 'lucide-react';
import { Product } from '../data/products';

interface ProductModalProps {
  product: Product | null;
  isInBox: boolean;
  onClose: () => void;
  onToggleBox: (product: Product) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  isInBox,
  onClose,
  onToggleBox,
}) => {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[1px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={product.fullName}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0B5D36]">
            {product.category} · {product.packSize}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
            aria-label="Close product details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="flex gap-4 items-start">
            <img
              src={product.image}
              alt={product.fullName}
              referrerPolicy="no-referrer"
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border border-gray-100 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-1 text-xs font-bold text-[#141414] bg-[#FEF9C3] px-2 py-0.5 rounded mb-1.5">
                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                <span>{product.rating}</span>
              </div>
              <h3 className="text-[17px] sm:text-[18px] font-extrabold text-[#141414] leading-snug">
                {product.fullName}
              </h3>
              <p className="text-xs font-semibold text-[#1EA86E] mt-1">{product.tagline}</p>

              <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
                <span className="text-lg font-extrabold text-[#141414]">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded">
                  Only ₹100 inside 5-in-1 Box
                </span>
              </div>
            </div>
          </div>

          <p className="text-[13.5px] text-gray-600 leading-relaxed">{product.description}</p>

          {/* Key Ingredients */}
          <div className="bg-[#F5FDF6] border border-[#D4F4D6] rounded-xl p-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#0B5D36] flex items-center gap-1.5 mb-2">
              <Leaf className="w-3.5 h-3.5" />
              Key Plant-Powered Ingredients
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {product.keyIngredients.map((ing) => (
                <span
                  key={ing}
                  className="text-xs font-medium text-[#1F2937] bg-white border border-[#D4F4D6] px-2.5 py-1 rounded-lg"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* How to use */}
          <div className="bg-gray-50 rounded-xl p-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-gray-700 flex items-center gap-1.5 mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1EA86E]" />
              How To Use
            </h4>
            <p className="text-[13px] text-gray-600 leading-relaxed">{product.howToUse}</p>
          </div>
        </div>

        {/* Sticky Footer Action */}
        <div className="p-4 border-t border-gray-100 bg-white shrink-0">
          <button
            type="button"
            onClick={() => {
              onToggleBox(product);
              onClose();
            }}
            className="w-full h-12 rounded-xl bg-[#5FD068] hover:bg-[#4EC057] text-white font-extrabold text-sm uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {isInBox ? (
              <>
                <Check className="w-4.5 h-4.5 stroke-[2.6]" />
                <span>Remove From Box</span>
              </>
            ) : (
              <>
                <Plus className="w-4.5 h-4.5 stroke-[2.6]" />
                <span>Add To 5-In-1 Box</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
