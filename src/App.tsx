/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HeroAndSteps } from './components/HeroAndSteps';
import { ProductCard } from './components/ProductCard';
import { BottomBoxBar } from './components/BottomBoxBar';
import { CartBox, CartDrawer } from './components/CartDrawer';
import { FaqAndFooter } from './components/FaqAndFooter';
import { ProductModal } from './components/ProductModal';
import { AccountModal, MenuDrawer, TrackOrderModal } from './components/UtilityModals';
import { BOX_PRICE, BOX_SIZE, Product, ProductCategory, PRODUCTS } from './data/products';

const STORAGE_BOX_KEY = 'plix_selected_box_v1';
const STORAGE_CART_KEY = 'plix_cart_boxes_v1';

export default function App() {
  const [activeBrand, setActiveBrand] = useState<'plix' | 'kids'>('plix');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'All'>('All');

  // Persist 5-slot box selection locally
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BOX_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, BOX_SIZE);
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  // Persist cart box locally (always 1 active 5-in-1 box at BOX_PRICE = 499)
  const [cartBoxes, setCartBoxes] = useState<CartBox[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return [{ ...parsed[0], price: BOX_PRICE }];
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [learnProduct, setLearnProduct] = useState<Product | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOX_KEY, JSON.stringify(selectedIds));
    } catch {
      // ignore
    }
  }, [selectedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartBoxes));
    } catch {
      // ignore
    }
  }, [cartBoxes]);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of PRODUCTS) map.set(p.id, p);
    return map;
  }, []);

  const selectedItems = useMemo(
    () =>
      selectedIds
        .map((id) => productMap.get(id))
        .filter((p): p is Product => Boolean(p)),
    [selectedIds, productMap]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.concern.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory]);

  const showTempToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const handleToggleBox = (product: Product) => {
    const existingIdx = selectedIds.indexOf(product.id);
    if (existingIdx !== -1) {
      setSelectedIds((prev) => prev.filter((_, idx) => idx !== existingIdx));
      return;
    }

    if (selectedIds.length >= BOX_SIZE) {
      showTempToast('Box is full (5/5)! Tap Update Box or remove an item.');
      return;
    }

    setSelectedIds((prev) => [...prev, product.id]);
  };

  const handleRemoveSlot = (slotIndex: number) => {
    setSelectedIds((prev) => prev.filter((_, idx) => idx !== slotIndex));
  };

  const handleUpdateBox = () => {
    if (selectedItems.length !== BOX_SIZE || isAddingToCart) return;
    setIsAddingToCart(true);

    // Match the exact "Adding to cart..." feedback -> Cart Drawer reveal in 02:02-02:08
    setTimeout(() => {
      const boxMrp = selectedItems.reduce((sum, item) => sum + item.price, 0);
      const newBox: CartBox = {
        id: 'box-5in1',
        items: selectedItems,
        price: BOX_PRICE,
        mrp: boxMrp,
      };
      // Replace/update the single 5-in-1 box so total is always Rs 499/-
      setCartBoxes([newBox]);
      setIsAddingToCart(false);
      setIsCartOpen(true);
    }, 700);
  };

  const handleRemoveCartBox = (boxId: string) => {
    setCartBoxes((prev) => prev.filter((b) => b.id !== boxId));
  };

  const handleClearCart = () => {
    setCartBoxes([]);
    setSelectedIds([]);
  };

  const handleBackClick = () => {
    if (searchQuery || activeCategory !== 'All') {
      setSearchQuery('');
      setActiveCategory('All');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Cart badge counts each box + its free diet plan (matching "2" in the video!)
  const cartBadgeCount = cartBoxes.length * 2;

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A] flex flex-col">
      {/* Sticky Brand Switcher + Green Header + Search */}
      <Header
        activeBrand={activeBrand}
        onBrandChange={(brand) => {
          setActiveBrand(brand);
          if (brand === 'kids') {
            showTempToast('Showing PLIX 5-in-1 Gift Box Collection');
          }
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartBadgeCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenTrack={() => setIsTrackOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Banner & How to Shop Steps */}
        <HeroAndSteps
          onCustomizeClick={() => {
            document.getElementById('box-catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 5 In 1 Gift Box Product Catalog Section */}
        <section id="box-catalog" className="max-w-5xl mx-auto px-3.5 sm:px-5 pt-5 pb-6">
          {/* Back Row (exact match to 00:05) */}
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={handleBackClick}
              className="text-[15px] font-medium text-[#1F1F1F] hover:text-[#0B5D36] transition-colors cursor-pointer py-1"
            >
              Back
            </button>
            {activeCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="text-xs font-bold text-[#1EA86E] hover:underline cursor-pointer"
              >
                Filter: {activeCategory} (Clear)
              </button>
            )}
          </div>

          {/* Centered Title: 5 In 1 Gift Box */}
          <h1 className="text-center text-[25px] sm:text-[30px] font-bold text-[#141414] tracking-tight mb-5">
            5 In 1 Gift Box
          </h1>

          {/* Product Grid: 2 columns on mobile (exact match to video), 3-4 on tablet/desktop */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-base font-bold text-gray-800">
                No products matched &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="mt-3 px-5 py-2 rounded-lg bg-[#5FD068] text-white text-sm font-bold cursor-pointer"
              >
                Show All 74 Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isInBox={selectedIds.includes(product.id)}
                  onToggleBox={handleToggleBox}
                  onLearnMore={setLearnProduct}
                />
              ))}
            </div>
          )}
        </section>

        {/* FAQs, Mint Pre-Footer & Dark Green Footer */}
        <FaqAndFooter
          onSelectConcern={setActiveCategory}
          onOpenTrack={() => setIsTrackOpen(true)}
          onOpenAccount={() => setIsAccountOpen(true)}
        />
      </main>

      {/* Sticky 5-Slot Box Builder Bar */}
      <BottomBoxBar
        selectedItems={selectedItems}
        onRemoveAt={handleRemoveSlot}
        onUpdateBox={handleUpdateBox}
        isAddingToCart={isAddingToCart}
        toastMessage={toastMessage}
      />

      {/* Slide-Over Shopping Cart Drawer & Checkout */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartBoxes={cartBoxes}
        onRemoveBox={handleRemoveCartBox}
        onClearCart={handleClearCart}
      />

      {/* Product Details ("Learn") Modal */}
      <ProductModal
        product={learnProduct}
        isInBox={learnProduct ? selectedIds.includes(learnProduct.id) : false}
        onClose={() => setLearnProduct(null)}
        onToggleBox={handleToggleBox}
      />

      {/* Utility Navigation, Track Order & Account Modals */}
      <MenuDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        onOpenTrack={() => setIsTrackOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
      />
      <TrackOrderModal isOpen={isTrackOpen} onClose={() => setIsTrackOpen(false)} />
      <AccountModal isOpen={isAccountOpen} onClose={() => setIsAccountOpen(false)} />
    </div>
  );
}
