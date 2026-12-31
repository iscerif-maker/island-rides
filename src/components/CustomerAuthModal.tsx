import React, { useState } from "react";
import { X, User, Phone, MapPin, Plus, Trash2, CheckCircle2, ShieldCheck, Globe } from "lucide-react";
import { useIslandEats } from "../state/store";
import { ISLAND_AREAS } from "../data/mockData";

interface CustomerAuthModalProps {
  onClose: () => void;
}

export const CustomerAuthModal: React.FC<CustomerAuthModalProps> = ({ onClose }) => {
  const { state, updateCustomerProfile, addSavedLocation, deleteSavedLocation } = useIslandEats();
  const profile = state.customerProfile;

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [language, setLanguage] = useState<"en" | "km">(profile.language || "en");

  // OTP simulation
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // New location form
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [locLabel, setLocLabel] = useState("");
  const [locArea, setLocArea] = useState(ISLAND_AREAS[0].name);
  const [locLandmark, setLocLandmark] = useState("");

  const handleSendOtp = () => {
    if (!phone.trim()) return;
    setOtpSent(true);
  };

  const handleVerifyOtp = () => {
    if (otpCode === "1234" || otpCode.length >= 4) {
      updateCustomerProfile({
        name: name.trim() || profile.name,
        phone: phone.trim() || profile.phone,
        isVerified: true,
        language
      });
      setIsVerifying(false);
      setSavedSuccess(true);
    } else {
      alert("Invalid code. For demo, enter 1234");
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile({
      name: name.trim(),
      phone: phone.trim(),
      language
    });
    setSavedSuccess(true);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleCreateLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locLabel.trim() || !locLandmark.trim()) return;

    const areaFound = ISLAND_AREAS.find((a) => a.name === locArea) || ISLAND_AREAS[0];
    addSavedLocation({
      label: locLabel.trim(),
      islandArea: areaFound.name,
      landmark: locLandmark.trim(),
      coords: areaFound.coords
    });

    setLocLabel("");
    setLocLandmark("");
    setShowAddLocation(false);
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl my-auto flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-[#D70F64] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-bold">
              👤
            </div>
            <div>
              <span className="text-[10px] uppercase font-extrabold tracking-wider text-white/80 block">
                Island Traveler Profile
              </span>
              <h3 className="font-extrabold text-base leading-tight">My Profile & Saved Bungalows</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 text-xs text-neutral-800">
          {savedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Profile updated successfully!</span>
            </div>
          )}

          {/* Account Details */}
          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-neutral-500">
                1. Account Details
              </h4>
              <div className="flex items-center gap-1.5">
                <Globe className="w-3 h-3 text-neutral-400" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as "en" | "km")}
                  className="bg-neutral-100 font-bold px-2 py-0.5 rounded text-[11px] border border-neutral-200"
                >
                  <option value="en">English (US)</option>
                  <option value="km">Khmer (ខ្មែរ)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-neutral-700 block mb-1">Your Name</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-900 focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-neutral-700 block mb-1">Phone / WhatsApp</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-900 focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* OTP Verification Pill */}
            <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className={`w-4 h-4 ${profile.isVerified ? "text-emerald-600" : "text-amber-500"}`} />
                <div>
                  <span className="font-extrabold text-neutral-900 block">
                    {profile.isVerified ? "Verified WhatsApp Traveler" : "Unverified Phone"}
                  </span>
                  <span className="text-[10px] text-neutral-500">
                    {profile.isVerified ? "Instant WhatsApp notifications enabled" : "Verify to receive tracking on WhatsApp"}
                  </span>
                </div>
              </div>

              {!profile.isVerified && !otpSent && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="bg-[#D70F64] text-white px-2.5 py-1 rounded-lg font-bold text-[11px]"
                >
                  Send OTP
                </button>
              )}
            </div>

            {otpSent && !profile.isVerified && (
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-2">
                <span className="text-[11px] font-bold text-amber-900 block">
                  Enter 4-digit OTP sent to {phone} (Demo: 1234)
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="1234"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-24 bg-white border border-amber-300 rounded-xl px-3 py-1.5 text-center font-black tracking-widest text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-bold text-xs"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-neutral-800 hover:bg-neutral-900 text-white font-bold py-2 rounded-xl text-xs"
            >
              Update Account Info
            </button>
          </form>

          {/* Saved Island Bungalows / Locations */}
          <div className="pt-3 border-t border-neutral-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-neutral-500">
                  2. Saved Island Drop-offs
                </h4>
                <p className="text-[10px] text-neutral-400">Select in 1-tap during checkout</p>
              </div>

              {!showAddLocation && (
                <button
                  type="button"
                  onClick={() => setShowAddLocation(true)}
                  className="text-[#D70F64] font-bold text-xs hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Location</span>
                </button>
              )}
            </div>

            {/* List of saved spots */}
            <div className="space-y-2">
              {profile.savedLocations.map((loc) => (
                <div
                  key={loc.id}
                  className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200 flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#D70F64] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-neutral-900 block">{loc.label}</span>
                      <span className="text-[10px] font-bold text-neutral-400 block">{loc.islandArea}</span>
                      <p className="text-[11px] text-neutral-600 mt-0.5">{loc.landmark}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteSavedLocation(loc.id)}
                    className="text-neutral-400 hover:text-red-500 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add new location inline */}
            {showAddLocation && (
              <form onSubmit={handleCreateLocation} className="p-3.5 bg-neutral-100 rounded-2xl border border-neutral-300 space-y-2.5">
                <span className="font-extrabold text-neutral-800 block text-[11px]">Add New Island Spot</span>
                <div>
                  <label className="text-[10px] font-bold text-neutral-600 block mb-0.5">Spot Name (e.g. My Beach Hammock)</label>
                  <input
                    type="text"
                    placeholder="e.g. Moonlight Bungalow 4"
                    value={locLabel}
                    onChange={(e) => setLocLabel(e.target.value)}
                    required
                    className="w-full bg-white border border-neutral-200 rounded-xl px-2.5 py-1.5 text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-neutral-600 block mb-0.5">Island Area</label>
                  <select
                    value={locArea}
                    onChange={(e) => setLocArea(e.target.value)}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-2.5 py-1.5 text-xs font-bold"
                  >
                    {ISLAND_AREAS.map((a) => (
                      <option key={a.name} value={a.name}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-neutral-600 block mb-0.5">Directions / Landmark Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Bungalow #, nearby signs, hammock color..."
                    value={locLandmark}
                    onChange={(e) => setLocLandmark(e.target.value)}
                    required
                    className="w-full bg-white border border-neutral-200 rounded-xl p-2.5 text-xs font-medium"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddLocation(false)}
                    className="px-3 py-1.5 text-neutral-600 font-bold text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#D70F64] text-white px-4 py-1.5 rounded-xl font-bold text-xs shadow-xs"
                  >
                    Save Spot
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
