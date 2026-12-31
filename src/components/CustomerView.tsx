import React, { useState } from "react";
import { Search, Star, Clock, Bike, Map, ChevronRight, Sparkles } from "lucide-react";
import { useIslandEats } from "../state/store";
import { IslandMap } from "./IslandMap";

export const CustomerView: React.FC = () => {
  const { state, setSelectedRestaurant } = useIslandEats();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showIslandMap, setShowIslandMap] = useState(false);

  const categories = ["All", "Seafood", "Khmer Grill", "Pizza", "Burgers", "Breakfast", "Coffee & Bakery"];

  const filteredRestaurants = state.restaurants.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cuisine.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
      r.categories.some((cat) =>
        cat.items.some((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
      );

    const matchesCategory =
      selectedCategory === "All" ||
      r.cuisine.some((c) => c.toLowerCase() === selectedCategory.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="pb-24">
      {/* Search & Island Delivery Announcement */}
      <div className="bg-white border-b border-neutral-200 px-4 py-3 shadow-2xs">
        <div className="max-w-5xl mx-auto space-y-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search grilled fish, woodfired pizza, coconuts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F3F4F6] pl-10 pr-4 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-[#D70F64] text-neutral-800 placeholder:text-neutral-400"
            />
          </div>

          {/* Island Highlights Pill */}
          <div className="flex items-center justify-between bg-amber-50 border border-amber-200/80 px-3 py-2 rounded-xl text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <span className="text-base">🛵</span>
              <span className="font-semibold">Bungalow & Pier Delivery</span>
              <span className="hidden sm:inline text-amber-700/80">• Drop your pin anywhere on the beach!</span>
            </div>
            <button
              onClick={() => setShowIslandMap(!showIslandMap)}
              className="flex items-center gap-1 font-bold text-[#D70F64] hover:underline"
            >
              <Map className="w-3.5 h-3.5" />
              <span>{showIslandMap ? "Hide Map" : "Island Map"}</span>
            </button>
          </div>

          {/* Optional Interactive Island Map Drawer */}
          {showIslandMap && (
            <div className="pt-1">
              <IslandMap restaurants={state.restaurants} heightClass="h-56" />
            </div>
          )}

          {/* Category Chips Carousel */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-[#D70F64] text-white shadow-xs"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Restaurant Feed */}
      <main className="max-w-5xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-neutral-900 tracking-tight">
            Available Restaurants on Island
          </h2>
          <span className="text-xs font-semibold text-neutral-500">
            {filteredRestaurants.length} places open
          </span>
        </div>

        {filteredRestaurants.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-neutral-200 p-8">
            <div className="text-4xl mb-3">🏝️</div>
            <h3 className="text-base font-bold text-neutral-800">No restaurants found</h3>
            <p className="text-xs text-neutral-500 mt-1">Try clearing your search or picking another category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRestaurants.map((restaurant) => (
              <div
                key={restaurant.id}
                onClick={() => setSelectedRestaurant(restaurant.id)}
                className="group bg-white rounded-2xl overflow-hidden border border-neutral-200/80 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col"
              >
                {/* Hero Image & Badges */}
                <div className="relative aspect-16/9 w-full bg-neutral-100 overflow-hidden">
                  <img
                    src={restaurant.heroImage}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  {/* Delivery time pill */}
                  <div className="absolute bottom-2.5 left-2.5 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-bold text-neutral-800 flex items-center gap-1 shadow-sm">
                    <Clock className="w-3 h-3 text-[#D70F64]" />
                    <span>{restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} min</span>
                  </div>

                  {/* Delivery fee badge */}
                  <div className="absolute top-2.5 right-2.5 bg-[#D70F64] text-white px-2 py-0.5 rounded-md text-[11px] font-extrabold shadow-sm flex items-center gap-1">
                    <Bike className="w-3 h-3" />
                    <span>${restaurant.deliveryFee.toFixed(2)} delivery</span>
                  </div>
                </div>

                {/* Info Container */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-extrabold text-neutral-900 text-base leading-snug group-hover:text-[#D70F64] transition-colors">
                        {restaurant.name}
                      </h3>
                      <div className="flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded-md text-amber-900 font-bold text-xs shrink-0">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        <span>{restaurant.rating}</span>
                      </div>
                    </div>

                    <p className="text-xs text-neutral-500 line-clamp-1 mt-1 font-medium">
                      {restaurant.tagline}
                    </p>

                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="text-[11px] font-semibold text-neutral-400">
                        📍 {restaurant.islandArea}
                      </span>
                      <span className="text-neutral-300">•</span>
                      <span className="text-[11px] font-medium text-neutral-600">
                        {restaurant.cuisine.join(", ")}
                      </span>
                    </div>

                    {restaurant.openingHours && (
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-neutral-500 mt-1.5">
                        <Clock className="w-3 h-3 text-[#D70F64]" />
                        <span>
                          {restaurant.openingHours.openTime} – {restaurant.openingHours.closeTime} ({restaurant.openingHours.daysOpen})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Bottom teaser */}
                  <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-bold text-[#D70F64]">
                    <span>View Menu ({restaurant.categories.reduce((s, c) => s + c.items.length, 0)} items)</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
