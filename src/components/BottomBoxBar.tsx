import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { BOX_PRICE, BOX_SIZE, Product } from '../data/products';

interface BottomBoxBarProps {
  selectedItems: Product[];
  onRemoveAt: (index: number) => void;
  onUpdateBox: () => void;
  isAddingToCart: boolean;
  toastMessage: string | null;
}

export const BottomBoxBar: React.FC<BottomBoxBarProps> = ({
  selectedItems,
  onRemoveAt,
  onUpdateBox,
  isAddingToCart,
  toastMessage,
}) => {
  const isFull = selectedItems.length === BOX_SIZE;
  const totalMrp = selectedItems.reduce((sum, item) => sum + item.price, 0);
  const totalSavings = Math.max(0, totalMrp - BOX_PRICE);
  const nextEmptyIndex = selectedItems.length < BOX_SIZE ? selectedItems.length : -1;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pointer-events-none">
      {/* Floating Toast ("Adding to cart..." exact match to 02:02 or info notice) */}
      {(isAddingToCart || toastMessage) && (
        <div className="flex justify-center px-4 pb-3 pointer-events-auto">
          <div className="inline-flex items-center gap-2 bg-white text-[#1EA86E] font-bold text-[15px] px-5 py-2.5 rounded-xl shadow-[0_6px_24px_rgba(0,0,0,0.16)] border border-gray-100">
            <CheckCircle2 className="w-5 h-5 fill-[#1EA86E] text-white shrink-0" />
            <span>{isAddingToCart ? 'Adding to cart...' : toastMessage}</span>
          </div>
        </div>
      )}

      {/* Main Sticky Bottom Box Builder Panel */}
      <div className="bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pointer-events-auto">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 pt-2.5 pb-3">
          {/* 5 Dashed Slots Row */}
          <div className="grid grid-cols-5 gap-2 sm:gap-3 mb-2.5">
            {Array.from({ length: BOX_SIZE }).map((_, idx) => {
              const item = selectedItems[idx];
              const isNextActive = idx === nextEmptyIndex;

              return (
                <div
                  key={idx}
                  className={`relative h-[54px] sm:h-[64px] rounded-lg border-[1.5px] border-dashed flex items-center justify-center transition-all ${
                    item
                      ? 'border-gray-300 bg-white'
                      : isNextActive
                        ? 'border-[#5FD068] bg-[#EAFAEB]'
                        : 'border-gray-300 bg-white'
                  }`}
                >
                  {item ? (
                    <>
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-[44px] h-[44px] sm:w-[52px] sm:h-[52px] object-cover rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() => onRemoveAt(idx)}
                        className="absolute -top-2 -right-1.5 w-5 h-5 rounded-full bg-[#1F1F1F] hover:bg-black text-white flex items-center justify-center shadow-sm cursor-pointer transition-transform active:scale-90"
                        aria-label={`Remove ${item.title} from slot ${idx + 1}`}
                      >
                        <X className="w-3 h-3 stroke-[2.8]" />
                      </button>
                    </>
                  ) : (
                    <span
                      className={`text-[11px] sm:text-xs font-medium select-none ${
                        isNextActive ? 'text-[#4B7F52]' : 'text-gray-400'
                      }`}
                    >
                      Item {idx + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Total & Update Box CTA Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[15px] sm:text-[17px] text-[#1A1A1A] leading-tight">
                <span className="font-normal text-[#333333]">Total: </span>
                <span className="font-extrabold tabular-nums">Rs {BOX_PRICE}/-</span>
              </div>
              {isFull ? (
                <div className="flex items-center gap-2 mt-0.5 text-[11.5px] sm:text-[12.5px] tabular-nums">
                  <span className="text-[#DC2626] line-through font-semibold">
                    MRP: ₹{totalMrp.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[#16A34A] font-bold">
                    Save ₹{totalSavings.toLocaleString('en-IN')}
                  </span>
                </div>
              ) : (
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Add {BOX_SIZE - selectedItems.length} more{' '}
                  {BOX_SIZE - selectedItems.length === 1 ? 'item' : 'items'} to unlock Rs {BOX_PRICE}{' '}
                  box
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={!isFull || isAddingToCart}
              onClick={onUpdateBox}
              className={`min-w-[146px] sm:min-w-[190px] h-11 px-5 rounded-lg font-bold text-[15px] transition-all cursor-pointer shrink-0 ${
                isFull
                  ? 'bg-[#5FD068] hover:bg-[#4EC057] text-white shadow-sm active:scale-[0.98]'
                  : 'bg-[#8E8E8E] text-white/95 cursor-not-allowed'
              }`}
            >
              Update Box
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
