import React, { useState } from "react";
import { X, Plus, Minus, Check } from "lucide-react";
import { MenuItem, Restaurant, SelectedOption } from "../types";
import { useIslandEats } from "../state/store";

interface ItemDetailModalProps {
  item: MenuItem;
  restaurant: Restaurant;
  onClose: () => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({ item, restaurant, onClose }) => {
  const { addToCart } = useIslandEats();
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");

  // Initialize selected options with defaults
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>(() => {
    const initial: SelectedOption[] = [];
    item.options?.forEach((group) => {
      if (group.choices.length > 0) {
        initial.push({
          groupTitle: group.title,
          choiceName: group.choices[0].name,
          extraPrice: group.choices[0].extraPrice
        });
      }
    });
    return initial;
  });

  const handleSelectOption = (groupTitle: string, choiceName: string, extraPrice: number) => {
    setSelectedOptions((prev) => {
      const filtered = prev.filter((o) => o.groupTitle !== groupTitle);
      return [...filtered, { groupTitle, choiceName, extraPrice }];
    });
  };

  const extraTotal = selectedOptions.reduce((sum, opt) => sum + opt.extraPrice, 0);
  const totalPrice = (item.price + extraTotal) * quantity;

  const handleAddToCart = () => {
    addToCart(item, restaurant, quantity, selectedOptions, specialInstructions);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div
        className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col animate-in slide-in-from-bottom duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Image Header */}
        <div className="relative h-52 sm:h-60 w-full bg-neutral-100 shrink-0">
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-white/90 hover:bg-white text-neutral-800 p-2 rounded-full shadow-md transition-transform active:scale-90"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xl font-extrabold text-neutral-900 leading-snug">{item.name}</h2>
              <span className="text-lg font-black text-neutral-900 shrink-0">
                ${item.price.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-1 font-normal leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Option Groups (Modifiers) */}
          {item.options && item.options.length > 0 && (
            <div className="space-y-4 pt-2 border-t border-neutral-100">
              {item.options.map((group) => (
                <div key={group.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wide">
                      {group.title}
                    </h4>
                    {group.required && (
                      <span className="text-[10px] font-bold text-[#D70F64] bg-[#D70F64]/10 px-2 py-0.5 rounded-full">
                        Required
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {group.choices.map((choice) => {
                      const isSelected = selectedOptions.some(
                        (o) => o.groupTitle === group.title && o.choiceName === choice.name
                      );
                      return (
                        <div
                          key={choice.id}
                          onClick={() =>
                            handleSelectOption(group.title, choice.name, choice.extraPrice)
                          }
                          className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                            isSelected
                              ? "border-[#D70F64] bg-[#D70F64]/5 text-neutral-900"
                              : "border-neutral-200 hover:border-neutral-300 text-neutral-700"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                isSelected
                                  ? "border-[#D70F64] bg-[#D70F64] text-white"
                                  : "border-neutral-300"
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </div>
                            <span>{choice.name}</span>
                          </div>
                          {choice.extraPrice > 0 && (
                            <span className="text-neutral-500 font-bold">
                              +${choice.extraPrice.toFixed(2)}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Special Instructions Input */}
          <div className="space-y-1.5 pt-2 border-t border-neutral-100">
            <label className="text-xs font-bold text-neutral-800">Special Instructions</label>
            <input
              type="text"
              placeholder="e.g. No raw onions, sauce packed separately..."
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              className="w-full bg-[#F3F4F6] px-3.5 py-2.5 rounded-xl text-xs font-medium text-neutral-800 placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
            />
          </div>
        </div>

        {/* Modal Bottom Action Bar */}
        <div className="p-4 border-t border-neutral-200 bg-white flex items-center gap-3">
          {/* Quantity Stepper */}
          <div className="flex items-center bg-neutral-100 rounded-xl p-1 shrink-0 border border-neutral-200">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="w-8 h-8 rounded-lg bg-white disabled:opacity-40 flex items-center justify-center text-neutral-700 shadow-2xs active:scale-95 transition-transform"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center text-xs font-bold text-neutral-900">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-neutral-700 shadow-2xs active:scale-95 transition-transform"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Big Pink Add Button */}
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-[#D70F64] hover:bg-[#c20c58] text-white font-extrabold text-sm py-3 px-4 rounded-xl shadow-md transition-all active:scale-98 flex items-center justify-between"
          >
            <span>Add to Cart</span>
            <span>${totalPrice.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
