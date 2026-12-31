import React, { useState } from "react";
import { ShoppingBag, X, Plus, Minus, ArrowRight, Trash2 } from "lucide-react";
import { useIslandEats } from "../state/store";
import { CheckoutModal } from "./CheckoutModal";

export const CartDrawer: React.FC = () => {
  const { state, updateCartQuantity, clearCart } = useIslandEats();
  const [isOpen, setIsOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const totalItemCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.itemTotal, 0);

  if (totalItemCount === 0) return null;

  const currentRestaurant = state.restaurants.find(
    (r) => r.id === state.cart[0]?.restaurantId
  );
  const deliveryFee = currentRestaurant?.deliveryFee || 1.5;
  const serviceFee = 0.25;
  const total = subtotal + deliveryFee + serviceFee;

  return (
    <>
      {/* Floating Bottom Bar (Sticky Foodpanda style) */}
      {!isOpen && !isCheckoutOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-30 max-w-lg mx-auto animate-in slide-in-from-bottom duration-200">
          <button
            onClick={() => setIsOpen(true)}
            className="w-full bg-[#D70F64] hover:bg-[#c20c58] text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-between font-bold text-sm transition-all active:scale-98"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center text-xs">
                {totalItemCount}
              </div>
              <span>View Basket • {currentRestaurant?.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>${subtotal.toFixed(2)}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Slide-over / Modal Cart Sheet */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-neutral-900 text-base">Your Basket</h3>
                <p className="text-xs text-neutral-500 font-medium">{currentRestaurant?.name}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={clearCart}
                  className="text-neutral-400 hover:text-red-500 p-1.5 rounded-lg transition-colors"
                  title="Clear basket"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="bg-neutral-100 text-neutral-700 p-1.5 rounded-full hover:bg-neutral-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Cart Items List */}
            <div className="p-4 overflow-y-auto space-y-3 flex-1 divide-y divide-neutral-100">
              {state.cart.map((item) => (
                <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <h4 className="font-extrabold text-xs text-neutral-900 leading-snug">
                      {item.menuItem.name}
                    </h4>
                    {item.selectedOptions.length > 0 && (
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        {item.selectedOptions.map((o) => o.choiceName).join(", ")}
                      </p>
                    )}
                    {item.specialInstructions && (
                      <p className="text-[10px] italic text-neutral-400 mt-0.5">
                        "{item.specialInstructions}"
                      </p>
                    )}
                    <span className="text-xs font-bold text-neutral-900 mt-1 inline-block">
                      ${item.itemTotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Stepper */}
                  <div className="flex items-center bg-neutral-100 rounded-lg p-0.5 shrink-0 border border-neutral-200">
                    <button
                      onClick={() => updateCartQuantity(item.id, -1)}
                      className="w-6 h-6 rounded bg-white flex items-center justify-center text-neutral-700 shadow-2xs active:scale-95"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-neutral-900">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateCartQuantity(item.id, 1)}
                      className="w-6 h-6 rounded bg-white flex items-center justify-center text-neutral-700 shadow-2xs active:scale-95"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Fee Breakdown */}
            <div className="p-4 bg-neutral-50 border-t border-neutral-200 space-y-1.5 text-xs text-neutral-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-neutral-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Island Scooter Delivery</span>
                <span className="font-bold text-neutral-900">${deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform Service Fee</span>
                <span className="font-bold text-neutral-900">${serviceFee.toFixed(2)}</span>
              </div>
              <div className="pt-2 border-t border-neutral-200 flex justify-between font-extrabold text-sm text-neutral-900">
                <span>Total</span>
                <span className="text-[#D70F64] font-black">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Bottom Checkout Button */}
            <div className="p-4 bg-white border-t border-neutral-200">
              <button
                onClick={() => {
                  setIsOpen(false);
                  setIsCheckoutOpen(true);
                }}
                className="w-full bg-[#D70F64] hover:bg-[#c20c58] text-white font-extrabold text-sm py-3.5 px-4 rounded-xl shadow-md transition-all active:scale-98 flex items-center justify-between"
              >
                <span>Proceed to Checkout</span>
                <span>${total.toFixed(2)}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Island Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutModal
          onClose={() => setIsCheckoutOpen(false)}
        />
      )}
    </>
  );
};
