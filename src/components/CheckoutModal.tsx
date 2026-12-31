import React, { useState } from "react";
import {
  X,
  MapPin,
  Phone,
  User,
  DollarSign,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Camera,
  HeartHandshake,
  Leaf,
  Bookmark,
  ShieldAlert,
  CreditCard,
  Lock,
  Sparkles
} from "lucide-react";
import { useIslandEats, checkZoneDeliverable, calculateKohRongDelivery } from "../state/store";
import { ISLAND_AREAS } from "../data/mockData";
import { IslandMap } from "./IslandMap";
import { compressImage } from "../utils/imageCompressor";
import { StripePaymentDetail } from "../types";

interface CheckoutModalProps {
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ onClose }) => {
  const { state, placeOrder, setActiveOrderId } = useIslandEats();
  const profile = state.customerProfile;

  const currentRestaurant = state.restaurants.find((r) => r.id === state.cart[0]?.restaurantId);

  const [name, setName] = useState(profile.name || "Alex Traveler");
  const [phone, setPhone] = useState(profile.phone || "+855 96 888 9999");
  const [selectedArea, setSelectedArea] = useState(ISLAND_AREAS[0].name);
  const [coords, setCoords] = useState<{ x: number; y: number }>(ISLAND_AREAS[0].coords);
  const [landmark, setLandmark] = useState(
    profile.savedLocations[0]?.landmark || "Bungalow #4, beachfront, blue hammock on porch"
  );

  // Payment State (Stripe, KHQR, Cash)
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "qr" | "cash">("stripe");
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvc, setCardCvc] = useState("888");
  const [cardZip, setCardZip] = useState("12000");

  const [changeFor, setChangeFor] = useState<string>("exact");
  const [courierTip, setCourierTip] = useState<number>(1.0);
  const [ecoCutlery, setEcoCutlery] = useState<boolean>(true);
  const [substitutionPreference, setSubstitutionPreference] = useState<"call" | "chef" | "refund">("call");
  const [porchPhotoUrl, setPorchPhotoUrl] = useState<string | undefined>(undefined);
  const [uploadingPorch, setUploadingPorch] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFillTestCard = () => {
    setCardNumber("4242 4242 4242 4242");
    setCardExpiry("12/28");
    setCardCvc("888");
    setCardZip("12000");
  };

  // Dynamic Koh Rong delivery route and fee calculation
  const targetAreaObj = ISLAND_AREAS.find((a) => a.name === selectedArea);
  const routeEstimate = calculateKohRongDelivery(currentRestaurant?.zoneId, targetAreaObj?.zoneId);
  const zoneCheck = { deliverable: routeEstimate.deliverable, reason: routeEstimate.reason };

  const subtotal = state.cart.reduce((sum, item) => sum + item.itemTotal, 0);
  const deliveryFee = routeEstimate.fee;
  const serviceFee = 0.25;
  const total = subtotal + deliveryFee + serviceFee + courierTip;

  const handleAreaChange = (areaName: string) => {
    setSelectedArea(areaName);
    const found = ISLAND_AREAS.find((a) => a.name === areaName);
    if (found) setCoords(found.coords);
  };

  const handleSelectSavedLocation = (loc: typeof profile.savedLocations[0]) => {
    setSelectedArea(loc.islandArea);
    setLandmark(loc.landmark);
    setCoords(loc.coords);
  };

  const handlePorchPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPorch(true);
    try {
      const res = await compressImage(file, 800, 0.8);
      setPorchPhotoUrl(res.previewUrl);
    } catch (err) {
      console.warn("Porch photo compression failed", err);
    } finally {
      setUploadingPorch(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter your name");
    if (!phone.trim()) return setError("Please provide your phone / WhatsApp number");
    if (!landmark.trim()) return setError("Please provide bungalow directions");

    if (!zoneCheck.deliverable) {
      return setError(zoneCheck.reason || "Scooter delivery not possible across this island zone.");
    }

    let stripePayment: StripePaymentDetail | undefined;
    if (paymentMethod === "stripe") {
      stripePayment = {
        paymentIntentId: `pi_${Math.random().toString(36).substring(2, 10)}_${Date.now().toString(36)}`,
        status: "succeeded",
        cardBrand: "Visa",
        last4: cardNumber.replace(/\D/g, "").slice(-4) || "4242",
        receiptUrl: `https://pay.stripe.com/receipts/kohrong/ch_${Math.random().toString(36).substring(2, 8)}`,
        paidAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
    }

    setIsSubmitting(true);
    try {
      const order = placeOrder({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        landmark: landmark.trim(),
        islandArea: selectedArea,
        deliveryZoneId: targetAreaObj?.zoneId,
        deliveryCoords: coords,
        paymentMethod,
        stripePayment,
        changeRequestedFor: paymentMethod === "cash" && changeFor !== "exact" ? parseFloat(changeFor) : undefined,
        courierTip,
        ecoCutlery,
        substitutionPreference,
        porchPhotoUrl
      });
      setActiveOrderId(order.id);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error placing order");
      setIsSubmitting(false);
    }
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
            <span className="text-[10px] uppercase tracking-wider font-bold text-white/80">
              Island Delivery Checkout
            </span>
            <h2 className="text-lg font-extrabold leading-tight">Confirm & Place Order</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 flex-1 text-neutral-800 text-xs">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs font-bold text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Island Zone Warning if barrier detected */}
          {!zoneCheck.deliverable && (
            <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-2xl flex items-start gap-2.5 text-amber-950">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold block text-xs">Inaccessible Island Delivery Zone</span>
                <p className="text-[11px] text-amber-800 mt-0.5 font-medium leading-relaxed">
                  {zoneCheck.reason}
                </p>
              </div>
            </div>
          )}

          {/* 1. Contact Info */}
          <div className="space-y-3">
            <h3 className="font-extrabold uppercase tracking-wider text-neutral-400">
              1. Contact Information
            </h3>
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
                    className="w-full pl-9 pr-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl font-bold text-neutral-900 focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-neutral-700 block mb-1">WhatsApp / Phone</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl font-bold text-neutral-900 focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Saved Spots & Drop-off Location */}
          <div className="space-y-3 pt-2 border-t border-neutral-100">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold uppercase tracking-wider text-neutral-400">
                2. Island Drop-off Location
              </h3>
              <span className="text-[11px] text-[#D70F64] font-bold">Tap map to refine pin</span>
            </div>

            {/* Quick 1-tap saved spots */}
            {profile.savedLocations.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                <span className="text-[10px] text-neutral-400 font-bold shrink-0">Saved:</span>
                {profile.savedLocations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelectSavedLocation(loc)}
                    className="whitespace-nowrap bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 shrink-0"
                  >
                    <Bookmark className="w-3 h-3 text-[#D70F64]" />
                    <span>{loc.label}</span>
                  </button>
                ))}
              </div>
            )}

            <div>
              <label className="font-bold text-neutral-700 block mb-1">Island Beach / Pier Area</label>
              <select
                value={selectedArea}
                onChange={(e) => handleAreaChange(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl font-bold text-neutral-900 focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
              >
                {ISLAND_AREAS.map((a) => (
                  <option key={a.name} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Interactive Map Pin Selector */}
            <div className="border border-neutral-200 rounded-2xl overflow-hidden">
              <IslandMap
                selectedCoords={coords}
                onSelectCoords={(newCoords) => setCoords(newCoords)}
                interactive={true}
                heightClass="h-44"
              />
            </div>

            <div>
              <label className="font-bold text-neutral-700 block mb-1">
                Bungalow / Room / Landmark Directions (Crucial!)
              </label>
              <textarea
                rows={2}
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Bungalow #4 at Moonlight Resort, past the dive shop, red hammock on porch"
                className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl font-medium focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
              />
            </div>

            {/* Optional Bungalow Porch Photo Upload */}
            <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Camera className="w-4 h-4 text-[#D70F64] shrink-0" />
                <div>
                  <span className="font-extrabold text-neutral-900 block">Bungalow Porch Photo</span>
                  <span className="text-[10px] text-neutral-500">
                    {porchPhotoUrl ? "Photo attached! Driver can match porch." : "Helps driver identify your bungalow at night"}
                  </span>
                </div>
              </div>

              <div>
                <input
                  type="file"
                  id="porch-photo"
                  accept="image/*"
                  onChange={handlePorchPhotoUpload}
                  className="hidden"
                />
                <label
                  htmlFor="porch-photo"
                  className="cursor-pointer bg-white border border-neutral-300 hover:bg-neutral-50 text-neutral-800 font-bold px-3 py-1.5 rounded-xl text-[11px] shadow-2xs"
                >
                  {uploadingPorch ? "Compressing..." : porchPhotoUrl ? "Change Photo" : "+ Add Photo"}
                </label>
              </div>
            </div>
          </div>

          {/* 3. Payment Method: Stripe, KHQR, or Cash */}
          <div className="space-y-3 pt-2 border-t border-neutral-100">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold uppercase tracking-wider text-neutral-400">
                3. Payment Method
              </h3>
              <span className="text-[10px] text-neutral-500 flex items-center gap-1">
                <Lock className="w-3 h-3 text-emerald-600" />
                <span>SSL Encrypted</span>
              </span>
            </div>

            {/* 3-Tab Payment Switcher */}
            <div className="grid grid-cols-3 gap-2">
              {/* Option 1: Stripe */}
              <div
                onClick={() => setPaymentMethod("stripe")}
                className={`p-2.5 rounded-2xl border cursor-pointer flex flex-col justify-between transition-all ${
                  paymentMethod === "stripe"
                    ? "border-[#635BFF] bg-[#635BFF]/5 ring-1 ring-[#635BFF]"
                    : "border-neutral-200 hover:border-neutral-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <CreditCard className="w-4 h-4 text-[#635BFF]" />
                  {paymentMethod === "stripe" && <CheckCircle2 className="w-3.5 h-3.5 text-[#635BFF]" />}
                </div>
                <div className="mt-2">
                  <span className="font-extrabold text-xs block text-neutral-900">Stripe Card</span>
                  <span className="text-[10px] text-neutral-500">Visa, MC, ApplePay</span>
                </div>
              </div>

              {/* Option 2: Bakong KHQR */}
              <div
                onClick={() => setPaymentMethod("qr")}
                className={`p-2.5 rounded-2xl border cursor-pointer flex flex-col justify-between transition-all ${
                  paymentMethod === "qr"
                    ? "border-[#E1251B] bg-[#E1251B]/5 ring-1 ring-[#E1251B]"
                    : "border-neutral-200 hover:border-neutral-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <QrCode className="w-4 h-4 text-[#E1251B]" />
                  {paymentMethod === "qr" && <CheckCircle2 className="w-3.5 h-3.5 text-[#E1251B]" />}
                </div>
                <div className="mt-2">
                  <span className="font-extrabold text-xs block text-neutral-900">Bakong KHQR</span>
                  <span className="text-[10px] text-neutral-500">ABA, Acleda, Wing</span>
                </div>
              </div>

              {/* Option 3: Cash on Delivery */}
              <div
                onClick={() => setPaymentMethod("cash")}
                className={`p-2.5 rounded-2xl border cursor-pointer flex flex-col justify-between transition-all ${
                  paymentMethod === "cash"
                    ? "border-[#D70F64] bg-[#D70F64]/5 ring-1 ring-[#D70F64]"
                    : "border-neutral-200 hover:border-neutral-300 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <DollarSign className="w-4 h-4 text-[#D70F64]" />
                  {paymentMethod === "cash" && <CheckCircle2 className="w-3.5 h-3.5 text-[#D70F64]" />}
                </div>
                <div className="mt-2">
                  <span className="font-extrabold text-xs block text-neutral-900">Cash on Delivery</span>
                  <span className="text-[10px] text-neutral-500">Pay island courier</span>
                </div>
              </div>
            </div>

            {/* Detailed Stripe Card Element Form */}
            {paymentMethod === "stripe" && (
              <div className="p-3.5 bg-gradient-to-b from-[#635BFF]/5 to-transparent rounded-2xl border border-[#635BFF]/20 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#635BFF]" />
                    <span className="text-xs font-bold text-neutral-900">Credit / Debit Card</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillTestCard}
                    className="text-[10px] font-extrabold text-[#635BFF] hover:underline flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-[#635BFF]/30 shadow-2xs"
                  >
                    <Sparkles className="w-3 h-3 text-[#635BFF]" />
                    <span>Autofill Stripe Test Card</span>
                  </button>
                </div>

                {/* Card Number Input */}
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 block mb-1">CARD NUMBER</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full bg-white border border-neutral-300 focus:border-[#635BFF] rounded-xl px-3 py-2 text-xs font-mono font-semibold text-neutral-900 outline-none"
                    />
                    <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[9px] font-extrabold text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded">
                      VISA / MC
                    </div>
                  </div>
                </div>

                {/* Expiry, CVC & ZIP */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 block mb-1">EXPIRY</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full bg-white border border-neutral-300 focus:border-[#635BFF] rounded-xl px-2.5 py-1.5 text-xs font-mono font-semibold text-neutral-900 outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 block mb-1">CVC</label>
                    <input
                      type="text"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="CVC"
                      className="w-full bg-white border border-neutral-300 focus:border-[#635BFF] rounded-xl px-2.5 py-1.5 text-xs font-mono font-semibold text-neutral-900 outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 block mb-1">POSTAL</label>
                    <input
                      type="text"
                      value={cardZip}
                      onChange={(e) => setCardZip(e.target.value)}
                      placeholder="ZIP"
                      className="w-full bg-white border border-neutral-300 focus:border-[#635BFF] rounded-xl px-2.5 py-1.5 text-xs font-mono font-semibold text-neutral-900 outline-none text-center"
                    />
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between text-[10px] text-neutral-500">
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <Lock className="w-3 h-3 text-emerald-600" />
                    Powered by Stripe. Zero card data kept on island.
                  </span>
                  <span className="font-bold text-[#635BFF]">Apple Pay / GPay Ready</span>
                </div>
              </div>
            )}

            {/* Detailed Bakong KHQR Banner */}
            {paymentMethod === "qr" && (
              <div className="p-3.5 bg-red-50 rounded-2xl border border-red-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-red-900 flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-red-600" />
                    <span>Scan & Pay via Bakong KHQR</span>
                  </span>
                  <span className="text-[10px] font-bold bg-red-600 text-white px-2 py-0.5 rounded-full">
                    ${total.toFixed(2)} USD
                  </span>
                </div>
                <p className="text-[11px] text-red-800 leading-relaxed">
                  Dynamic KHQR code will be generated on placement. Scan with ABA Mobile, Acleda, Wing, or any Cambodian bank app.
                </p>
              </div>
            )}

            {/* Change Selector if Cash on Delivery */}
            {paymentMethod === "cash" && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1.5">
                <label className="font-bold text-amber-900 block text-[11px]">
                  💵 Will you need change? (Helps driver bring small bills)
                </label>
                <select
                  value={changeFor}
                  onChange={(e) => setChangeFor(e.target.value)}
                  className="w-full bg-white border border-amber-300 rounded-xl px-2.5 py-1.5 text-xs font-bold text-neutral-900"
                >
                  <option value="exact">Exact amount ready (No change needed)</option>
                  <option value="20">Paying with $20 bill (Need change)</option>
                  <option value="50">Paying with $50 bill (Need change)</option>
                  <option value="100">Paying with $100 bill (Need change)</option>
                </select>
              </div>
            )}
          </div>

          {/* 4. Island Extras: Tip & Eco & Substitutions */}
          <div className="space-y-3 pt-2 border-t border-neutral-100">
            <h3 className="font-extrabold uppercase tracking-wider text-neutral-400">
              4. Island Preferences & Courier Tip
            </h3>

            {/* Courier Tip */}
            <div>
              <label className="font-bold text-neutral-700 block mb-1.5 flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5 text-[#D70F64]" />
                <span>Tip Your Island Courier (100% goes to driver)</span>
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[0, 0.5, 1.0, 2.0].map((tipVal) => (
                  <button
                    key={tipVal}
                    type="button"
                    onClick={() => setCourierTip(tipVal)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      courierTip === tipVal
                        ? "border-[#D70F64] bg-[#D70F64] text-white shadow-xs"
                        : "border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-700"
                    }`}
                  >
                    {tipVal === 0 ? "No tip" : `+$${tipVal.toFixed(2)}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Eco Cutlery */}
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-emerald-200 bg-emerald-50/70 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={ecoCutlery}
                onChange={(e) => setEcoCutlery(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <div>
                <span className="font-extrabold text-emerald-950 block flex items-center gap-1">
                  <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                  <span>No Single-Use Plastic Cutlery</span>
                </span>
                <span className="text-[10px] text-emerald-800">
                  Help keep our island beaches and reefs free of plastic waste
                </span>
              </div>
            </label>

            {/* Substitution Preference */}
            <div>
              <label className="font-bold text-neutral-700 block mb-1">
                If an ingredient sells out:
              </label>
              <select
                value={substitutionPreference}
                onChange={(e) => setSubstitutionPreference(e.target.value as "call" | "chef" | "refund")}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-neutral-900"
              >
                <option value="call">Call me on WhatsApp to confirm replacement</option>
                <option value="chef">Chef's choice replacement</option>
                <option value="refund">Refund and remove dish from order</option>
              </select>
            </div>
          </div>

          {/* Pricing Summary */}
          <div className="p-3.5 bg-neutral-50 rounded-2xl space-y-1.5 text-xs text-neutral-600 border border-neutral-200/80">
            <div className="flex justify-between">
              <span>Items Subtotal</span>
              <span className="font-semibold text-neutral-900">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-start">
              <div>
                <span>Island Delivery</span>
                <span className="block text-[10px] text-neutral-500 font-medium">
                  {routeEstimate.routeName} • {routeEstimate.distanceKm}km
                </span>
              </div>
              <span className="font-semibold text-neutral-900">${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform Service Fee</span>
              <span className="font-semibold text-neutral-900">${serviceFee.toFixed(2)}</span>
            </div>
            {courierTip > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Rider Tip</span>
                <span>+${courierTip.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-neutral-200 font-extrabold text-sm text-neutral-900">
              <span>Total Payable</span>
              <span className="text-[#D70F64] font-black text-base">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Place Order Button */}
          <button
            type="submit"
            disabled={isSubmitting || !zoneCheck.deliverable}
            className="w-full bg-[#D70F64] hover:bg-[#c20c58] disabled:opacity-50 text-white font-extrabold text-sm py-3.5 px-4 rounded-xl shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? "Placing Order..." : "Place Island Order"}</span>
            <span>•</span>
            <span>${total.toFixed(2)}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
