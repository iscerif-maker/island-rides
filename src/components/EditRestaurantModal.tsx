import React, { useState } from "react";
import { X, Camera, Clock, Bike, MapPin, Store, AlertCircle } from "lucide-react";
import { Restaurant } from "../types";
import { ImagePickerModal } from "./ImagePickerModal";
import { ISLAND_AREAS } from "../data/mockData";

interface EditRestaurantModalProps {
  restaurant: Restaurant;
  onSave: (updates: Partial<Restaurant>) => void;
  onClose: () => void;
}

export const EditRestaurantModal: React.FC<EditRestaurantModalProps> = ({
  restaurant,
  onSave,
  onClose
}) => {
  const [name, setName] = useState(restaurant.name);
  const [tagline, setTagline] = useState(restaurant.tagline);
  const [cuisineStr, setCuisineStr] = useState(restaurant.cuisine.join(", "));
  const [heroImage, setHeroImage] = useState(restaurant.heroImage);
  const [islandArea, setIslandArea] = useState(restaurant.islandArea);
  const [openTime, setOpenTime] = useState(restaurant.openingHours?.openTime || "10:00 AM");
  const [closeTime, setCloseTime] = useState(restaurant.openingHours?.closeTime || "10:00 PM");
  const [daysOpen, setDaysOpen] = useState(restaurant.openingHours?.daysOpen || "Daily");
  const [prepMin, setPrepMin] = useState(restaurant.deliveryTimeMin.toString());
  const [prepMax, setPrepMax] = useState(restaurant.deliveryTimeMax.toString());
  const [deliveryFee, setDeliveryFee] = useState(restaurant.deliveryFee.toString());

  const [showImagePicker, setShowImagePicker] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter restaurant name");

    const pMin = parseInt(prepMin) || 20;
    const pMax = parseInt(prepMax) || 30;
    const fee = parseFloat(deliveryFee) || 1.5;

    const cuisines = cuisineStr
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    onSave({
      name: name.trim(),
      tagline: tagline.trim(),
      cuisine: cuisines.length > 0 ? cuisines : restaurant.cuisine,
      heroImage,
      islandArea,
      deliveryTimeMin: pMin,
      deliveryTimeMax: pMax,
      deliveryFee: fee,
      openingHours: {
        openTime: openTime.trim(),
        closeTime: closeTime.trim(),
        daysOpen: daysOpen.trim()
      }
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div
        className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl my-auto flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-[#D70F64] text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-white/80 block">
              Vendor Settings
            </span>
            <h3 className="font-extrabold text-base leading-tight">Edit Restaurant Profile & Hours</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 flex-1 text-neutral-800 text-xs">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs font-bold text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Restaurant Hero Banner Photo */}
          <div className="relative h-44 rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-200 group">
            <img src={heroImage} alt={name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/30" />
            <button
              type="button"
              onClick={() => setShowImagePicker(true)}
              className="absolute bottom-3 right-3 bg-white/95 hover:bg-white text-neutral-900 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 shadow-md backdrop-blur-xs transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-[#D70F64]" />
              <span>Change Cover Photo</span>
            </button>
          </div>

          {/* Profile Details */}
          <div className="space-y-3">
            <div>
              <label className="font-bold text-neutral-700 block mb-1">Restaurant Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
              />
            </div>

            <div>
              <label className="font-bold text-neutral-700 block mb-1">Tagline / Highlight</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g. Catch of the day grilled on coconut husks"
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-medium text-neutral-800 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
              />
            </div>

            <div>
              <label className="font-bold text-neutral-700 block mb-1">Cuisines (comma-separated)</label>
              <input
                type="text"
                value={cuisineStr}
                onChange={(e) => setCuisineStr(e.target.value)}
                placeholder="e.g. Seafood, BBQ, Khmer Grill"
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-medium text-neutral-800 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
              />
            </div>

            <div>
              <label className="font-bold text-neutral-700 block mb-1">Island Area</label>
              <select
                value={islandArea}
                onChange={(e) => setIslandArea(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-bold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#D70F64]"
              >
                {ISLAND_AREAS.map((a) => (
                  <option key={a.name} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Operating Hours */}
          <div className="pt-2 border-t border-neutral-100 space-y-2">
            <h4 className="font-extrabold text-neutral-900 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#D70F64]" />
              <span>Operating Schedule</span>
            </h4>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] font-bold text-neutral-600 block mb-1">Opens At</label>
                <input
                  type="text"
                  placeholder="10:00 AM"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-neutral-900"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-neutral-600 block mb-1">Closes At</label>
                <input
                  type="text"
                  placeholder="10:00 PM"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-neutral-900"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-neutral-600 block mb-1">Days Active</label>
                <input
                  type="text"
                  placeholder="Daily"
                  value={daysOpen}
                  onChange={(e) => setDaysOpen(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-neutral-900"
                />
              </div>
            </div>
          </div>

          {/* Logistics & Prep times */}
          <div className="pt-2 border-t border-neutral-100 space-y-2">
            <h4 className="font-extrabold text-neutral-900 flex items-center gap-1.5">
              <Bike className="w-3.5 h-3.5 text-[#D70F64]" />
              <span>Delivery Time & Fee</span>
            </h4>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] font-bold text-neutral-600 block mb-1">Min Prep (mins)</label>
                <input
                  type="number"
                  value={prepMin}
                  onChange={(e) => setPrepMin(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-neutral-900"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-neutral-600 block mb-1">Max Prep (mins)</label>
                <input
                  type="number"
                  value={prepMax}
                  onChange={(e) => setPrepMax(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-neutral-900"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-neutral-600 block mb-1">Delivery Fee (\$)</label>
                <input
                  type="number"
                  step="0.5"
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-neutral-900"
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-neutral-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 font-bold text-xs hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#D70F64] hover:bg-[#c20c58] text-white font-extrabold text-xs shadow-md transition-all active:scale-98"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* Embedded Image Picker */}
      {showImagePicker && (
        <ImagePickerModal
          currentImage={heroImage}
          title="Select Cover Photo"
          onSelectImage={(newUrl) => setHeroImage(newUrl)}
          onClose={() => setShowImagePicker(false)}
        />
      )}
    </div>
  );
};
