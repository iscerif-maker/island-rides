import React, { useState } from "react";
import { ArrowLeft, Star, Clock, Bike, Plus, Info, Check, X, MessageSquare, CheckCircle2 } from "lucide-react";
import { useIslandEats } from "../state/store";
import { MenuItem } from "../types";
import { ItemDetailModal } from "./ItemDetailModal";

export const RestaurantDetailView: React.FC = () => {
  const { state, setSelectedRestaurant } = useIslandEats();
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("");
  const [showReviewsModal, setShowReviewsModal] = useState(false);

  const restaurant = state.restaurants.find((r) => r.id === state.selectedRestaurantId);

  if (!restaurant) {
    return (
      <div className="p-8 text-center">
        <p>Restaurant not found.</p>
        <button
          onClick={() => setSelectedRestaurant(null)}
          className="mt-4 text-[#D70F64] font-bold"
        >
          Return to list
        </button>
      </div>
    );
  }

  return (
    <div className="pb-32 bg-[#F7F7F7] min-h-screen">
      {/* Top Header Banner */}
      <div className="relative h-48 sm:h-64 w-full bg-neutral-900">
        <img
          src={restaurant.heroImage}
          alt={restaurant.name}
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Back Button */}
        <button
          onClick={() => setSelectedRestaurant(null)}
          className="absolute top-4 left-4 bg-white/90 hover:bg-white text-neutral-900 p-2 rounded-full shadow-md transition-transform active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Restaurant Title Info overlay */}
        <div className="absolute bottom-4 left-4 right-4 text-white max-w-5xl mx-auto">
          <div className="flex items-center gap-2">
            <span className="bg-[#D70F64] text-white text-[10px] uppercase font-extrabold px-2 py-0.5 rounded">
              Island Verified
            </span>
            <span className="text-xs text-white/80 font-medium">📍 {restaurant.islandArea}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mt-1 leading-tight drop-shadow-sm">
            {restaurant.name}
          </h1>
          <p className="text-xs sm:text-sm text-white/90 mt-0.5 font-medium drop-shadow-xs">
            {restaurant.tagline}
          </p>
        </div>
      </div>

      {/* Quick Meta Stats Bar */}
      <div className="bg-white border-b border-neutral-200 px-4 py-3 shadow-2xs">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 text-xs font-semibold text-neutral-700">
          <button
            onClick={() => setShowReviewsModal(true)}
            className="flex items-center gap-1.5 hover:bg-amber-50 px-2 py-1 -ml-2 rounded-xl transition-colors cursor-pointer group text-left"
            title="Click to view diner reviews and chef replies"
          >
            <Star className="w-4 h-4 text-amber-500 fill-amber-500 group-hover:scale-110 transition-transform" />
            <span className="font-extrabold text-neutral-900">{restaurant.rating}</span>
            <span className="text-neutral-500 underline decoration-dotted underline-offset-2">({restaurant.reviewCount} reviews)</span>
          </button>
          <div className="flex items-center gap-1.5 text-neutral-600">
            <Clock className="w-4 h-4 text-[#D70F64]" />
            <span>{restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} min</span>
          </div>
          {restaurant.openingHours && (
            <div className="hidden sm:flex items-center gap-1.5 text-neutral-600">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>
                {restaurant.openingHours.openTime} – {restaurant.openingHours.closeTime} ({restaurant.openingHours.daysOpen})
              </span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-neutral-600">
            <Bike className="w-4 h-4 text-[#D70F64]" />
            <span>${restaurant.deliveryFee.toFixed(2)} delivery</span>
          </div>
        </div>
      </div>

      {/* Menu Categories Navigation Tabs */}
      <div className="sticky top-[53px] z-20 bg-white border-b border-neutral-200 px-4 py-2.5 shadow-xs">
        <div className="max-w-5xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
          {restaurant.categories.map((cat) => (
            <a
              key={cat.id}
              href={`#${cat.id}`}
              onClick={() => setActiveCategoryTab(cat.id)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                activeCategoryTab === cat.id
                  ? "bg-[#D70F64] text-white"
                  : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
              }`}
            >
              {cat.name}
            </a>
          ))}
        </div>
      </div>

      {/* Menu Items Container */}
      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-8">
        {restaurant.categories.map((category) => (
          <section key={category.id} id={category.id} className="scroll-mt-32">
            <h2 className="text-lg font-extrabold text-neutral-900 mb-3 border-l-4 border-[#D70F64] pl-2.5">
              {category.name}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {category.items.map((item) => {
                const isOutOfStock = !item.isAvailable;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (!isOutOfStock) setSelectedMenuItem(item);
                    }}
                    className={`bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-xs flex items-start justify-between gap-3 transition-all ${
                      isOutOfStock
                        ? "opacity-60 cursor-not-allowed bg-neutral-50"
                        : "hover:border-neutral-300 hover:shadow-sm cursor-pointer"
                    }`}
                  >
                    {/* Item Details */}
                    <div className="flex-1 flex flex-col justify-between h-full min-h-[90px]">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-sm text-neutral-900 leading-snug">
                            {item.name}
                          </h3>
                          {item.isPopular && (
                            <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-1.5 py-0.2 rounded">
                              Popular
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-500 mt-1 line-clamp-2 font-normal leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm font-black text-neutral-900">
                          ${item.price.toFixed(2)}
                        </span>
                        {isOutOfStock && (
                          <span className="text-[11px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                            Sold Out Today
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Thumbnail & Add Button */}
                    <div className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-neutral-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      {!isOutOfStock && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMenuItem(item);
                          }}
                          className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-[#D70F64] hover:bg-[#c20c58] text-white flex items-center justify-center shadow-md active:scale-90 transition-transform"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </main>

      {/* Item Detail Modal Sheet */}
      {selectedMenuItem && (
        <ItemDetailModal
          item={selectedMenuItem}
          restaurant={restaurant}
          onClose={() => setSelectedMenuItem(null)}
        />
      )}

      {/* Guest Reviews & Kitchen Replies Modal */}
      {showReviewsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in"
          onClick={() => setShowReviewsModal(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-5 text-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-white" />
                  <h3 className="font-black text-lg">Guest Reviews & Chef Replies</h3>
                </div>
                <p className="text-xs text-white/80 mt-0.5">
                  {restaurant.name} • {restaurant.rating}★ rating ({restaurant.reviewCount} total)
                </p>
              </div>
              <button
                onClick={() => setShowReviewsModal(false)}
                className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content list */}
            <div className="p-5 overflow-y-auto space-y-4 divide-y divide-neutral-100 flex-1">
              {state.orders.filter((o) => o.restaurantId === restaurant.id && o.ratings).length === 0 ? (
                <div className="text-center py-10 text-neutral-400 space-y-2">
                  <Star className="w-8 h-8 mx-auto text-neutral-300" />
                  <p className="text-sm font-bold text-neutral-600">No verified reviews yet</p>
                  <p className="text-xs text-neutral-400">Order from this kitchen to leave the first review!</p>
                </div>
              ) : (
                state.orders
                  .filter((o) => o.restaurantId === restaurant.id && o.ratings)
                  .map((ord) => {
                    const r = ord.ratings!;
                    return (
                      <div key={ord.id} className="pt-4 first:pt-0 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs text-neutral-900">
                              {ord.customerName}
                            </span>
                            <span className="text-[10px] text-neutral-400">
                              • {r.createdAt || ord.createdAt}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg text-[11px] font-bold text-amber-900">
                            <span>{r.foodStars}★</span>
                            <span className="text-amber-600 text-[9px]">Food</span>
                          </div>
                        </div>

                        {/* Dish summary */}
                        <div className="text-[11px] text-neutral-500 flex flex-wrap gap-1">
                          {ord.items.map((it, idx) => (
                            <span key={idx} className="bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded text-[10px]">
                              {it.quantity}x {it.menuItem.name}
                            </span>
                          ))}
                        </div>

                        {/* Review text */}
                        {r.review && (
                          <p className="text-xs text-neutral-700 bg-neutral-50 p-2.5 rounded-xl italic">
                            "{r.review}"
                          </p>
                        )}

                        {/* Tags */}
                        {r.foodTags && r.foodTags.length > 0 && (
                          <div className="flex gap-1 flex-wrap">
                            {r.foodTags.map((tag, i) => (
                              <span key={i} className="text-[9px] bg-amber-100/70 text-amber-900 px-2 py-0.5 rounded-md font-bold">
                                ✨ {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Restaurant Reply */}
                        {r.restaurantReply?.message && (
                          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-neutral-800 space-y-1 ml-3 shadow-2xs">
                            <div className="flex items-center justify-between font-bold text-[11px] text-emerald-900">
                              <span className="flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Response from {r.restaurantReply.repliedBy || "Kitchen"}
                              </span>
                              <span className="text-[10px] text-emerald-700 font-normal">
                                {r.restaurantReply.repliedAt}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-800 italic pl-4">
                              "{r.restaurantReply.message}"
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
