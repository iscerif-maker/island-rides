import React, { useState } from "react";
import { ShoppingBag, MapPin, ChefHat, Bike, ShieldCheck, User } from "lucide-react";
import { useIslandEats } from "../state/store";
import { Role } from "../types";
import { CustomerAuthModal } from "./CustomerAuthModal";

export const Header: React.FC = () => {
  const { state, setRole, setSelectedRestaurant, setActiveOrderId } = useIslandEats();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const totalCartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = state.cart.reduce((sum, item) => sum + item.itemTotal, 0);

  const activeOrdersCount = state.orders.filter(
    (o) => o.status !== "delivered" && o.status !== "cancelled"
  ).length;

  const roles: { key: Role; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: "customer", label: "Customer", icon: <User className="w-3.5 h-3.5" /> },
    {
      key: "restaurant",
      label: "Kitchen",
      icon: <ChefHat className="w-3.5 h-3.5" />,
      badge: state.orders.filter((o) => o.status === "placed" || o.status === "preparing").length
    },
    {
      key: "driver",
      label: "Driver",
      icon: <Bike className="w-3.5 h-3.5" />,
      badge: state.orders.filter((o) => o.status === "ready_for_pickup" || (o.status === "delivering" && o.driverId === state.activeDriverId)).length
    },
    { key: "admin", label: "Admin", icon: <ShieldCheck className="w-3.5 h-3.5" /> }
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#D70F64] text-white shadow-md select-none">
        {/* Top Island Location & Role Switcher Bar */}
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo & Island Picker */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { setSelectedRestaurant(null); setRole("customer"); }}>
            <div className="w-9 h-9 rounded-xl bg-white text-[#D70F64] flex items-center justify-center font-black text-xl shadow-sm">
              🐼
            </div>
            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-extrabold text-base tracking-tight">island panda</span>
                <span className="bg-white/20 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded text-white">
                  MVP
                </span>
              </div>
              <div className="flex items-center gap-1 text-white/90 text-xs mt-0.5 font-medium">
                <MapPin className="w-3 h-3 text-white fill-white" />
                <span>Koh Rong Island • Koh Touch Port</span>
              </div>
            </div>
          </div>

          {/* Multi-Role Quick Switcher for seamless testing */}
          <div className="flex items-center bg-black/20 p-1 rounded-xl backdrop-blur-xs">
            {roles.map((r) => {
              const isActive = state.role === r.key;
              return (
                <button
                  key={r.key}
                  onClick={() => {
                    setRole(r.key);
                    if (r.key === "customer") setSelectedRestaurant(null);
                  }}
                  className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-white text-[#D70F64] shadow-xs"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {r.icon}
                  <span className="hidden sm:inline">{r.label}</span>
                  {r.badge !== undefined && r.badge > 0 && (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold leading-none ${
                        isActive ? "bg-[#D70F64] text-white" : "bg-white text-[#D70F64]"
                      }`}
                    >
                      {r.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Customer Profile & Cart or Active Order Button */}
          {state.role === "customer" && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-white/20 hover:bg-white/30 text-white text-xs font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors border border-white/25"
                title="Customer Profile & Saved Bungalow Spots"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{state.customerProfile.name.split(" ")[0]}</span>
                <span className="text-[10px] bg-white/20 px-1 rounded uppercase font-extrabold">{state.customerProfile.language}</span>
              </button>

              {state.activeOrderId && (
                <button
                  onClick={() => setActiveOrderId(state.activeOrderId)}
                  className="bg-white/20 hover:bg-white/30 text-white text-xs font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors border border-white/25"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>Track Order</span>
                </button>
              )}

              {totalCartCount > 0 && (
                <div className="bg-white text-[#D70F64] font-bold text-xs px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-sm">
                  <ShoppingBag className="w-4 h-4" />
                  <span>{totalCartCount}</span>
                  <span className="text-neutral-300">|</span>
                  <span>${cartSubtotal.toFixed(2)}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Profile & Saved Spots Modal */}
      {showAuthModal && <CustomerAuthModal onClose={() => setShowAuthModal(false)} />}
    </>
  );
};

