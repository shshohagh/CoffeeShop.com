import React, { useState } from 'react';
import { X, Plus, Minus, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { CupSize, MilkType, SweetnessLevel } from '../types';

export const CustomizerModal: React.FC = () => {
  const { customizingItem, closeCustomizer, addToCart } = useCart();

  const [size, setSize] = useState<CupSize>('Medium');
  const [milk, setMilk] = useState<MilkType>('Whole Milk');
  const [sweetness, setSweetness] = useState<SweetnessLevel>('50%');
  const [extraShot, setExtraShot] = useState(false);
  const [whippedCream, setWhippedCream] = useState(false);
  const [quantity, setQuantity] = useState(1);

  if (!customizingItem) return null;

  // Calculate live item price
  let computedPrice = customizingItem.price;
  if (size === 'Large') computedPrice += 0.8;
  if (size === 'Small') computedPrice -= 0.4;
  if (extraShot) computedPrice += 1.0;
  if (whippedCream) computedPrice += 0.5;
  if (milk === 'Oat Milk' || milk === 'Almond Milk') computedPrice += 0.6;
  const itemTotal = (computedPrice * quantity).toFixed(2);

  const handleAdd = () => {
    addToCart(
      customizingItem,
      {
        size,
        milk,
        sweetness,
        extraShot,
        whippedCream,
      },
      quantity
    );
    closeCustomizer();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#FAF7F2] rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#E2D5C5] relative flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="relative h-48 bg-[#EAE0D3] shrink-0">
          <img
            src={customizingItem.image}
            alt={customizingItem.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <button
            onClick={closeCustomizer}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <h3 className="font-display font-bold text-2xl drop-shadow-xs">
              {customizingItem.name}
            </h3>
            <p className="text-xs text-white/90 line-clamp-1">
              {customizingItem.description}
            </p>
          </div>
        </div>

        {/* Modal Body / Scrollable Options */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          
          {/* Size Selector */}
          <div>
            <label className="block text-xs font-bold text-[#2C1810] uppercase tracking-wider mb-2">
              Select Size
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(['Small', 'Medium', 'Large'] as CupSize[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center transition-all ${
                    size === s
                      ? 'bg-[#4A2E1F] text-white border-[#4A2E1F] shadow-xs'
                      : 'bg-white border-[#D9C8B5] text-[#2C1810] hover:bg-[#F2ECE4]'
                  }`}
                >
                  <div>{s}</div>
                  <div className="text-[10px] opacity-80 mt-0.5">
                    {s === 'Small' ? '12 oz (-$0.40)' : s === 'Medium' ? '16 oz (Std)' : '20 oz (+$0.80)'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Milk Options */}
          <div>
            <label className="block text-xs font-bold text-[#2C1810] uppercase tracking-wider mb-2">
              Milk Choice
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Whole Milk', 'Oat Milk', 'Almond Milk', 'Skim Milk'] as MilkType[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMilk(m)}
                  className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-between transition-all ${
                    milk === m
                      ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                      : 'bg-white border-[#D9C8B5] text-[#2C1810] hover:bg-[#F2ECE4]'
                  }`}
                >
                  <span>{m}</span>
                  {milk === m ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    (m === 'Oat Milk' || m === 'Almond Milk') && (
                      <span className="text-[10px] text-[#8A7970]">+0.60</span>
                    )
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Sweetness */}
          <div>
            <label className="block text-xs font-bold text-[#2C1810] uppercase tracking-wider mb-2">
              Sweetness
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['0%', '50%', '100%'] as SweetnessLevel[]).map((sw) => (
                <button
                  key={sw}
                  type="button"
                  onClick={() => setSweetness(sw)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    sweetness === sw
                      ? 'bg-[#4A2E1F] text-white border-[#4A2E1F]'
                      : 'bg-white border-[#D9C8B5] text-[#2C1810] hover:bg-[#F2ECE4]'
                  }`}
                >
                  {sw === '0%' ? 'Unsweetened' : sw === '50%' ? 'Half Sweet' : 'Regular (100%)'}
                </button>
              ))}
            </div>
          </div>

          {/* Extras */}
          <div>
            <label className="block text-xs font-bold text-[#2C1810] uppercase tracking-wider mb-2">
              Custom Add-ons
            </label>
            <div className="space-y-2">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#D9C8B5] cursor-pointer hover:bg-[#F5EFE6]">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={extraShot}
                    onChange={(e) => setExtraShot(e.target.checked)}
                    className="rounded text-[#4A2E1F] focus:ring-[#4A2E1F]"
                  />
                  <span className="text-xs font-semibold text-[#2C1810]">Extra Espresso Shot</span>
                </div>
                <span className="text-xs text-[#6B5E57] font-sans">+$1.00</span>
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#D9C8B5] cursor-pointer hover:bg-[#F5EFE6]">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={whippedCream}
                    onChange={(e) => setWhippedCream(e.target.checked)}
                    className="rounded text-[#4A2E1F] focus:ring-[#4A2E1F]"
                  />
                  <span className="text-xs font-semibold text-[#2C1810]">Whipped Cream Topping</span>
                </div>
                <span className="text-xs text-[#6B5E57] font-sans">+$0.50</span>
              </label>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-[#FAF7F2] border-t border-[#EAE0D3] flex items-center justify-between gap-4">
          {/* Quantity Stepper */}
          <div className="flex items-center gap-3 bg-white border border-[#D9C8B5] rounded-xl px-2.5 py-1.5 shadow-2xs">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-1 hover:text-[#B86B35]"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-sm font-bold text-[#2C1810] w-5 text-center">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="p-1 hover:text-[#B86B35]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add CTA */}
          <button
            onClick={handleAdd}
            className="flex-1 py-3 px-6 rounded-full bg-[#4A2E1F] hover:bg-[#382115] text-white font-semibold text-sm shadow-md transition-all active:scale-98"
          >
            Add to Order · ${itemTotal}
          </button>
        </div>

      </div>
    </div>
  );
};
