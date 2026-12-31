import React, { useState, useEffect } from "react";
import {
  Bike,
  Navigation,
  CheckCircle2,
  Phone,
  MessageSquare,
  MapPin,
  DollarSign,
  Package,
  AlertCircle,
  Moon,
  Sun,
  Camera,
  AlertTriangle,
  Clock,
  Check,
  X,
  ShieldAlert,
  Wallet,
  QrCode,
  Zap,
  ArrowRight
} from "lucide-react";
import { useIslandEats } from "../state/store";
import { IslandMap } from "./IslandMap";
import { ImagePickerModal } from "./ImagePickerModal";

export const DriverPortal: React.FC = () => {
  const {
    state,
    setActiveDriverId,
    driverClaimOrder,
    driverReleaseOrder,
    driverTriggerSOS,
    driverPickedUpOrder,
    driverDeliveredOrder,
    toggleDriverDarkMode,
    updateDriverKHQR
  } = useIslandEats();

  const isDark = state.driverDarkMode;

  const activeDriver =
    state.drivers.find((d) => d.id === state.activeDriverId) || state.drivers[0];

  // Active delivery assigned to this driver
  const myActiveOrder = state.orders.find(
    (o) =>
      o.driverId === activeDriver.id &&
      (o.status === "preparing" || o.status === "ready_for_pickup" || o.status === "delivering")
  );

  // Orders available for any driver to claim
  const availableOrders = state.orders.filter(
    (o) =>
      !o.driverId &&
      (o.status === "ready_for_pickup" || o.status === "preparing")
  );

  // Claim countdown calculation (12 mins from claimedAt)
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);

  // Proof of Delivery photo state
  const [showPodModal, setShowPodModal] = useState(false);
  const [podPhotoUrl, setPodPhotoUrl] = useState<string>("");

  // SOS Breakdown modal state
  const [showSosModal, setShowSosModal] = useState(false);
  const [sosReason, setSosReason] = useState("Stuck in beach sand");

  // KHQR management state
  const [activeTab, setActiveTab] = useState<"missions" | "khqr">("missions");
  const [showKHQRModal, setShowKHQRModal] = useState(false);
  const [bakongIdInput, setBakongIdInput] = useState("");
  const [savedKHQRNotice, setSavedKHQRNotice] = useState(false);

  // Driver instant payouts
  const myPayouts = (state.khqrPayouts || []).filter(
    (p) => p.recipientType === "driver" && p.recipientId === activeDriver.id
  );
  const totalKHQRPayouts = myPayouts.reduce((sum, p) => sum + p.amount, 0);

  useEffect(() => {
    if (!myActiveOrder || !myActiveOrder.claimedAt) {
      setSecondsRemaining(null);
      return;
    }

    const claimTimeoutMs = 12 * 60 * 1000; // 12 minutes
    const updateCountdown = () => {
      const elapsed = Date.now() - (myActiveOrder.claimedAt || Date.now());
      const remaining = Math.max(0, Math.floor((claimTimeoutMs - elapsed) / 1000));
      setSecondsRemaining(remaining);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [myActiveOrder?.claimedAt, myActiveOrder?.id]);

  const openGoogleMaps = (coords: { x: number; y: number }, label: string) => {
    // Koh Rong approximate coordinates base
    const baseLat = 10.58;
    const baseLng = 103.29;
    const lat = baseLat + (coords.y / 100) * 0.05;
    const lng = baseLng + (coords.x / 100) * 0.05;
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    window.open(url, "_blank");
  };

  const handleConfirmDelivery = () => {
    if (!myActiveOrder) return;
    const photoToUse = podPhotoUrl || "https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80";
    driverDeliveredOrder(myActiveOrder.id, photoToUse);
    setPodPhotoUrl("");
  };

  const handleConfirmSos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myActiveOrder) return;
    driverTriggerSOS(myActiveOrder.id, sosReason);
    setShowSosModal(false);
  };

  const wallet = activeDriver.cashWallet || {
    totalCollected: 0,
    feesEarned: 0,
    tipsEarned: 0
  };

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className={`min-h-[85vh] transition-colors duration-200 ${
      isDark ? "bg-neutral-950 text-neutral-100" : "bg-transparent text-neutral-900"
    } pb-28 max-w-5xl mx-auto px-4 pt-4`}>
      {/* Driver Header Profile & Daily Earnings */}
      <div className={`p-4 rounded-3xl border shadow-xs mb-4 flex flex-wrap items-center justify-between gap-4 transition-colors ${
        isDark ? "bg-neutral-900 border-neutral-800" : "bg-white border-neutral-200/80"
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold transition-colors ${
            isDark ? "bg-emerald-950/70 border border-emerald-800 text-emerald-400" : "bg-emerald-50 border border-emerald-200 text-emerald-600"
          }`}>
            <Bike className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                Courier Mode
              </span>
              <button
                onClick={toggleDriverDarkMode}
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 transition-colors ${
                  isDark ? "bg-amber-400/20 text-amber-300 border border-amber-400/30" : "bg-neutral-100 hover:bg-neutral-200 text-neutral-600"
                }`}
                title="Toggle High-Contrast OLED Night Mode"
              >
                {isDark ? <Sun className="w-3 h-3 text-amber-400" /> : <Moon className="w-3 h-3 text-neutral-600" />}
                <span>{isDark ? "Day Mode" : "OLED Night"}</span>
              </button>
            </div>

            <select
              value={activeDriver.id}
              onChange={(e) => setActiveDriverId(e.target.value)}
              className={`font-black text-base bg-transparent border-b border-dashed focus:outline-hidden py-0.5 ${
                isDark ? "text-white border-neutral-700" : "text-neutral-900 border-neutral-300"
              }`}
            >
              {state.drivers.map((d) => (
                <option key={d.id} value={d.id} className={isDark ? "bg-neutral-900 text-white" : ""}>
                  {d.name} ({d.scooter})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Driver Cash Wallet Summary */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className={`px-3 py-1.5 rounded-xl border text-right ${
            isDark ? "bg-neutral-800/80 border-neutral-700" : "bg-neutral-50 border-neutral-200"
          }`}>
            <span className="text-[10px] uppercase font-bold text-neutral-400 block">Today Trips</span>
            <span className="text-sm font-black">
              {activeDriver.deliveriesCompletedToday}
            </span>
          </div>

          <div className={`px-3 py-1.5 rounded-xl border text-right ${
            isDark ? "bg-amber-950/40 border-amber-800 text-amber-300" : "bg-amber-50 border-amber-200 text-amber-900"
          }`}>
            <span className="text-[10px] uppercase font-bold text-amber-500 block">Cash in Pocket</span>
            <span className="text-sm font-black">
              ${wallet.totalCollected.toFixed(2)}
            </span>
          </div>

          <div className={`px-3.5 py-1.5 rounded-xl border text-right ${
            isDark ? "bg-emerald-950/60 border-emerald-700 text-emerald-400" : "bg-emerald-50 border border-emerald-200 text-emerald-800"
          }`}>
            <span className="text-[10px] uppercase font-bold text-emerald-500 block">Driver Pay + Tips</span>
            <span className="text-base font-black">
              ${(wallet.feesEarned + wallet.tipsEarned).toFixed(2)}
            </span>
          </div>

          <div className={`px-3.5 py-1.5 rounded-xl border text-right ${
            isDark ? "bg-red-950/60 border-red-800 text-red-300" : "bg-red-50 border-red-200 text-red-800"
          }`}>
            <span className="text-[10px] uppercase font-bold text-red-500 block">Instant KHQR Paid</span>
            <span className="text-base font-black">
              ${totalKHQRPayouts.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Driver Navigation Tabs */}
      <div className="flex gap-2 border-b border-neutral-200/40 pb-3 mb-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab("missions")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === "missions"
              ? "bg-[#D70F64] text-white shadow-xs"
              : isDark
              ? "bg-neutral-900 text-neutral-300 border border-neutral-800 hover:bg-neutral-800"
              : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50"
          }`}
        >
          <Bike className="w-3.5 h-3.5" />
          <span>Missions & Orders {myActiveOrder ? "(1 Active)" : `(${availableOrders.length} Available)`}</span>
        </button>

        <button
          onClick={() => setActiveTab("khqr")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === "khqr"
              ? "bg-[#E1251B] text-white shadow-xs"
              : isDark
              ? "bg-neutral-900 text-neutral-300 border border-neutral-800 hover:bg-neutral-800"
              : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50"
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>My KHQR & Instant Payouts</span>
          {myPayouts.length > 0 && (
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
              activeTab === "khqr" ? "bg-white text-[#E1251B]" : "bg-red-100 text-red-700"
            }`}>
              ${totalKHQRPayouts.toFixed(0)}
            </span>
          )}
        </button>
      </div>

      {/* Active Ongoing Mission & Available Orders Tab */}
      {activeTab === "missions" && (
        myActiveOrder ? (
        <div className="space-y-4">
          <div className={`rounded-3xl border-2 p-5 shadow-xl space-y-4 relative overflow-hidden transition-colors ${
            isDark ? "bg-neutral-900 border-emerald-500 shadow-emerald-950/30" : "bg-white border-emerald-500 shadow-lg"
          }`}>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  Active Mission
                </span>
                <span className="font-extrabold text-sm">{myActiveOrder.id}</span>
              </div>

              {/* 12-Minute Countdown & SOS */}
              <div className="flex items-center gap-2">
                {secondsRemaining !== null && (
                  <div className={`px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1 ${
                    secondsRemaining < 180 ? "bg-red-500 text-white animate-pulse" : isDark ? "bg-neutral-800 text-neutral-200" : "bg-neutral-100 text-neutral-800"
                  }`}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatCountdown(secondsRemaining)}</span>
                  </div>
                )}

                <button
                  onClick={() => setShowSosModal(true)}
                  className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1 shadow-xs transition-colors"
                  title="Scooter breakdown / sand trap"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>SOS</span>
                </button>
              </div>
            </div>

            {/* Instant Automated KHQR Payout Banner */}
            {myActiveOrder.driverPayout && (
              <div className="p-3.5 bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl text-white shadow-md flex items-center justify-between gap-3 animate-in fade-in">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-amber-300 fill-amber-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] uppercase font-black tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                        ⚡ Instant Bakong Payout
                      </span>
                      <span className="text-[10px] font-mono text-emerald-200">
                        {myActiveOrder.driverPayout.txHash}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-white/95 mt-0.5">
                      <strong>${myActiveOrder.driverPayout.amount.toFixed(2)}</strong> paid directly to your KHQR for accepting this mission!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("khqr")}
                  className="shrink-0 bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1"
                >
                  <span>My QR</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* High-Contrast Cash Collection & Change Guidance Banner */}
            <div className={`p-4 rounded-2xl border-2 space-y-2 ${
              myActiveOrder.paymentMethod === "cash"
                ? "bg-amber-400 text-neutral-950 border-amber-500 shadow-md"
                : isDark ? "bg-emerald-950/60 border-emerald-700 text-emerald-200" : "bg-emerald-50 border-emerald-300 text-emerald-900"
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-black text-xs uppercase tracking-wider">
                  {myActiveOrder.paymentMethod === "cash"
                    ? "💵 Cash on Delivery Required"
                    : myActiveOrder.paymentMethod === "stripe"
                    ? "💳 Stripe Card Payment (Online Settled)"
                    : "📱 Bakong KHQR Verified (Online Settled)"}
                </span>
                <span className="text-xl font-black">
                  ${myActiveOrder.total.toFixed(2)}
                </span>
              </div>

              {/* Exact Change Prompt */}
              {myActiveOrder.changeRequestedFor && myActiveOrder.paymentMethod === "cash" && (
                <div className="bg-black text-amber-300 p-2.5 rounded-xl font-mono text-xs font-black flex items-center justify-between">
                  <span>CUSTOMER PAYS WITH: ${myActiveOrder.changeRequestedFor.toFixed(2)}</span>
                  <span className="bg-amber-400 text-black px-2 py-0.5 rounded text-[11px]">
                    GIVE CHANGE: ${(myActiveOrder.changeRequestedFor - myActiveOrder.total).toFixed(2)}
                  </span>
                </div>
              )}

              {/* Tip earned notice */}
              {myActiveOrder.courierTip && myActiveOrder.courierTip > 0 ? (
                <div className="text-xs font-extrabold text-emerald-900 flex items-center gap-1 pt-0.5">
                  <span>🎁 Customer added a ${myActiveOrder.courierTip.toFixed(2)} tip for you!</span>
                </div>
              ) : null}
            </div>

            {/* Stage 1: Pickup from Restaurant */}
            <div className={`p-4 rounded-2xl border transition-all ${
              myActiveOrder.status !== "delivering"
                ? isDark ? "bg-amber-950/30 border-amber-600 ring-2 ring-amber-500/20" : "bg-amber-50/70 border-amber-300 ring-2 ring-amber-400/20"
                : isDark ? "bg-neutral-800/40 border-neutral-700 opacity-60" : "bg-neutral-50 border-neutral-200 opacity-70"
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-amber-600 block">
                    Step 1: Pick Up from Restaurant
                  </span>
                  <h3 className="font-extrabold text-base mt-0.5">
                    {myActiveOrder.restaurantName}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    📍 {myActiveOrder.restaurantArea}
                  </p>
                </div>
                <button
                  onClick={() => openGoogleMaps(myActiveOrder.restaurantCoords, myActiveOrder.restaurantName)}
                  className={`border px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs ${
                    isDark ? "bg-neutral-800 border-neutral-700 text-neutral-200 hover:bg-neutral-700" : "bg-white border-neutral-300 hover:bg-neutral-50 text-neutral-800"
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5 text-[#D70F64]" />
                  <span>Navigate</span>
                </button>
              </div>

              {/* Order contents checklist */}
              <div className="mt-3 pt-2 border-t border-neutral-200/40 text-xs space-y-1">
                <span className="font-bold text-neutral-400 block mb-1">Verify with kitchen:</span>
                {myActiveOrder.items.map((i) => (
                  <div key={i.id} className="flex justify-between font-medium">
                    <span>• {i.quantity}x {i.menuItem.name}</span>
                    {i.selectedOptions.length > 0 && (
                      <span className="text-[11px] text-amber-500 font-semibold">
                        ({i.selectedOptions.map((o) => o.choiceName).join(", ")})
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {myActiveOrder.status !== "delivering" && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => driverReleaseOrder(myActiveOrder.id)}
                    className={`px-3 py-3 rounded-xl font-bold text-xs border ${
                      isDark ? "bg-neutral-800 border-neutral-700 text-neutral-300 hover:bg-neutral-700" : "bg-white border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                    }`}
                    title="Release back to pool if unable to pickup"
                  >
                    Release
                  </button>

                  <button
                    onClick={() => driverPickedUpOrder(myActiveOrder.id)}
                    className="flex-1 bg-[#D70F64] hover:bg-[#c20c58] text-white py-3 rounded-xl font-black text-xs shadow-md transition-all active:scale-98 flex items-center justify-center gap-1.5"
                  >
                    <Package className="w-4 h-4" />
                    <span>Picked Up From Stove (Start Scooter)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Stage 2: Deliver to Customer Bungalow */}
            <div className={`p-4 rounded-2xl border transition-all ${
              myActiveOrder.status === "delivering"
                ? isDark ? "bg-emerald-950/40 border-emerald-600 ring-2 ring-emerald-500/20" : "bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20"
                : isDark ? "bg-neutral-800/40 border-neutral-700" : "bg-neutral-50 border-neutral-200"
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-emerald-500 block">
                    Step 2: Deliver to Customer
                  </span>
                  <h3 className="font-extrabold text-base mt-0.5">
                    {myActiveOrder.customerName}
                  </h3>
                  <p className="text-xs font-bold mt-0.5">
                    📍 {myActiveOrder.islandArea}
                  </p>
                </div>
                <button
                  onClick={() => openGoogleMaps(myActiveOrder.deliveryCoords, myActiveOrder.customerName)}
                  className={`border px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs ${
                    isDark ? "bg-neutral-800 border-neutral-700 text-neutral-200 hover:bg-neutral-700" : "bg-white border-neutral-300 hover:bg-neutral-50 text-neutral-800"
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Navigate</span>
                </button>
              </div>

              {/* Landmark directions */}
              <div className={`mt-2.5 p-2.5 rounded-xl border text-xs ${
                isDark ? "bg-neutral-800 border-neutral-700" : "bg-white border-neutral-200"
              }`}>
                <span className="text-[10px] font-bold text-neutral-400 uppercase block">
                  Bungalow / Landmark Directions:
                </span>
                <p className="font-extrabold mt-0.5">{myActiveOrder.landmark}</p>
              </div>

              {/* Porch Drop-off Reference Photo (Customer uploaded) */}
              {myActiveOrder.porchPhotoUrl && (
                <div className={`mt-2.5 p-2.5 rounded-xl border text-xs space-y-1.5 ${
                  isDark ? "bg-neutral-800/80 border-neutral-700" : "bg-neutral-100 border-neutral-200"
                }`}>
                  <span className="text-[10px] font-bold text-neutral-400 uppercase block">
                    Customer Porch Drop-off Spot Photo:
                  </span>
                  <div className="w-full h-32 rounded-lg overflow-hidden border border-neutral-300/40">
                    <img
                      src={myActiveOrder.porchPhotoUrl}
                      alt="Customer porch reference"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              {/* Contact Customer Links */}
              <div className="mt-3 flex items-center gap-2">
                <a
                  href={`https://wa.me/${myActiveOrder.customerPhone.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp Customer</span>
                </a>

                <a
                  href={`tel:${myActiveOrder.customerPhone}`}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors border ${
                    isDark ? "bg-neutral-800 border-neutral-700 text-neutral-200 hover:bg-neutral-700" : "bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border-neutral-200"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
              </div>

              {/* Proof of Delivery (POD) Snapshot Button & Confirmation */}
              {myActiveOrder.status === "delivering" && (
                <div className="mt-3 space-y-2 pt-2 border-t border-neutral-200/40">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-400">Proof of Delivery (POD):</span>
                    <button
                      type="button"
                      onClick={() => setShowPodModal(true)}
                      className={`text-xs font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 border ${
                        podPhotoUrl
                          ? "bg-emerald-500 text-white border-emerald-600"
                          : isDark ? "bg-neutral-800 border-neutral-700 text-neutral-300" : "bg-white border-neutral-300 text-neutral-800"
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{podPhotoUrl ? "Photo Snapped ✓" : "Snap Drop-off Photo"}</span>
                    </button>
                  </div>

                  {podPhotoUrl && (
                    <div className="w-full h-24 rounded-xl overflow-hidden border border-emerald-400">
                      <img src={podPhotoUrl} alt="POD Preview" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <button
                    onClick={handleConfirmDelivery}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-black text-xs shadow-md transition-all active:scale-98 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Handed to Customer & Paid</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mini route map */}
            <div className="border border-neutral-200/50 rounded-2xl overflow-hidden">
              <IslandMap
                selectedCoords={myActiveOrder.deliveryCoords}
                driverCoords={myActiveOrder.driverLocation || myActiveOrder.restaurantCoords}
                targetCoords={myActiveOrder.deliveryCoords}
                heightClass="h-40"
              />
            </div>
          </div>
        </div>
      ) : (
        /* Available Orders to Claim */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider">
              Available Delivery Jobs Nearby ({availableOrders.length})
            </h3>
            <span className="text-xs text-neutral-500">First come, first served</span>
          </div>

          {availableOrders.length === 0 ? (
            <div className={`p-8 rounded-3xl border border-dashed text-center space-y-2 ${
              isDark ? "bg-neutral-900 border-neutral-800" : "bg-white border-neutral-300"
            }`}>
              <div className="text-3xl">🌴</div>
              <h4 className="font-bold text-sm">No deliveries waiting right now</h4>
              <p className="text-xs text-neutral-500">
                Keep this screen open. When a kitchen finishes cooking an order, it will appear here instantly with sound alert.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableOrders.map((order) => (
                <div
                  key={order.id}
                  className={`rounded-2xl border p-4 shadow-xs space-y-3 transition-colors ${
                    isDark ? "bg-neutral-900 border-neutral-800 hover:border-neutral-700" : "bg-white border-neutral-200 hover:border-neutral-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-extrabold text-sm">{order.id}</span>
                      <p className="text-xs text-neutral-500">{order.createdAt} • {order.items.reduce((s, i) => s + i.quantity, 0)} items</p>
                    </div>
                    <span className="bg-emerald-500/20 text-emerald-400 font-black text-sm px-2.5 py-1 rounded-lg border border-emerald-500/30">
                      +${order.deliveryFee.toFixed(2)}
                    </span>
                  </div>

                  {/* Route points */}
                  <div className={`p-3 rounded-xl text-xs space-y-2 ${
                    isDark ? "bg-neutral-800/70" : "bg-neutral-50"
                  }`}>
                    <div className="flex items-start gap-2">
                      <span className="text-amber-500 font-bold">1. Pickup:</span>
                      <span className="font-extrabold">{order.restaurantName} ({order.restaurantArea})</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold">2. Dropoff:</span>
                      <span className="font-medium">{order.islandArea} — {order.landmark}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => driverClaimOrder(order.id, activeDriver.id)}
                    className="w-full bg-[#D70F64] hover:bg-[#c20c58] text-white py-2.5 rounded-xl font-extrabold text-xs shadow-md transition-all active:scale-98 flex items-center justify-center gap-1.5"
                  >
                    <Bike className="w-4 h-4" />
                    <span>Claim Delivery (+${order.deliveryFee.toFixed(2)})</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )
    )}

      {/* Tab: My KHQR & Instant Payouts */}
      {activeTab === "khqr" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Banner */}
          <div className="p-5 bg-gradient-to-r from-red-600 to-rose-700 rounded-3xl text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="bg-white/20 text-white font-extrabold text-[10px] uppercase px-2.5 py-0.5 rounded-full">
                  Bakong Courier Instant Settlement
                </span>
                <span className="text-emerald-300 font-bold text-xs flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Instant Pay on Accept
                </span>
              </div>
              <h2 className="text-xl font-black tracking-tight">Courier Automatic KHQR Payouts</h2>
              <p className="text-xs text-white/85 max-w-xl leading-relaxed">
                As a Koh Rong courier, you are paid the instant you accept a delivery mission. Delivery fees and customer tips are transferred straight to your registered Bakong / ABA KHQR code without waiting for shift end.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/20 text-center shrink-0 w-full sm:w-auto">
              <span className="text-[10px] uppercase font-bold text-white/70 block">Total Disbursed Today</span>
              <span className="text-2xl font-black text-white">
                ${totalKHQRPayouts.toFixed(2)}
              </span>
              <span className="text-[10px] text-white/80 block mt-0.5">{myPayouts.length} successful payouts</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Courier KHQR details */}
            <div className={`p-5 rounded-3xl border shadow-sm space-y-4 ${
              isDark ? "bg-neutral-900 border-neutral-800" : "bg-white border-neutral-200"
            }`}>
              <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-[#E1251B]" />
                  <h3 className="font-extrabold text-sm">Courier KHQR Code</h3>
                </div>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Verified
                </span>
              </div>

              {/* QR Image Display */}
              <div className={`flex justify-center p-3 rounded-2xl border border-dashed ${
                isDark ? "bg-neutral-950 border-neutral-800" : "bg-neutral-50 border-neutral-300"
              }`}>
                {activeDriver.khqrImage ? (
                  <img
                    src={activeDriver.khqrImage}
                    alt="Courier KHQR Code"
                    className="w-56 h-auto rounded-xl shadow-xs border border-neutral-200 bg-white"
                  />
                ) : (
                  <div className="w-56 h-64 flex flex-col items-center justify-center text-neutral-400 p-4 text-center">
                    <QrCode className="w-12 h-12 mb-2 text-neutral-500" />
                    <span className="text-xs font-bold">No KHQR Uploaded</span>
                    <span className="text-[10px]">Upload your Bakong/ABA QR to receive instant mission payouts</span>
                  </div>
                )}
              </div>

              {/* Bakong Account ID input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400 block">
                  Bakong Account / Mobile ID
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={bakongIdInput || activeDriver.bakongAccountId || ""}
                    onChange={(e) => setBakongIdInput(e.target.value)}
                    placeholder="e.g. sophat.k@aba or 0979998888@aclb"
                    className={`flex-1 border rounded-xl px-3 py-2 text-xs font-mono font-semibold outline-none ${
                      isDark ? "bg-neutral-950 border-neutral-700 text-white" : "bg-neutral-50 border-neutral-300 text-neutral-900"
                    }`}
                  />
                  <button
                    onClick={() => {
                      updateDriverKHQR(activeDriver.id, activeDriver.khqrImage || "", bakongIdInput || activeDriver.bakongAccountId);
                      setSavedKHQRNotice(true);
                      setTimeout(() => setSavedKHQRNotice(false), 2500);
                    }}
                    className="bg-[#D70F64] hover:bg-[#c20c58] text-white px-3 py-2 rounded-xl text-xs font-extrabold transition-all shrink-0"
                  >
                    Save
                  </button>
                </div>
                {savedKHQRNotice && (
                  <p className="text-[10px] text-emerald-500 font-bold animate-in fade-in">
                    ✓ Bakong ID updated successfully!
                  </p>
                )}
              </div>

              {/* Upload Button */}
              <button
                type="button"
                onClick={() => setShowKHQRModal(true)}
                className="w-full bg-[#E1251B] hover:bg-[#b81b13] text-white py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>Upload / Change KHQR Photo</span>
              </button>
            </div>

            {/* Courier Payouts Ledger Table */}
            <div className={`lg:col-span-2 p-5 rounded-3xl border shadow-sm space-y-4 flex flex-col justify-between ${
              isDark ? "bg-neutral-900 border-neutral-800" : "bg-white border-neutral-200"
            }`}>
              <div>
                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                  <div>
                    <h3 className="font-extrabold text-sm">Mission Settlement Ledger</h3>
                    <p className="text-[11px] text-neutral-400">
                      Disbursed immediately upon tapping "Claim Delivery"
                    </p>
                  </div>
                  <span className="text-xs font-bold text-neutral-400">
                    {myPayouts.length} disbursements
                  </span>
                </div>

                <div className="overflow-x-auto mt-3">
                  {myPayouts.length === 0 ? (
                    <div className="text-center py-12 text-neutral-400">
                      <QrCode className="w-10 h-10 mx-auto mb-2 text-neutral-500" />
                      <p className="font-bold text-xs">No KHQR payouts yet today</p>
                      <p className="text-[11px] text-neutral-500">
                        When you claim available orders, payouts will settle here instantly.
                      </p>
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-400 text-[10px] uppercase tracking-wider">
                          <th className="pb-2">Order ID</th>
                          <th className="pb-2">Trigger Event</th>
                          <th className="pb-2">Disbursement Tx</th>
                          <th className="pb-2">Time</th>
                          <th className="pb-2 text-right">Amount</th>
                          <th className="pb-2 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                        {myPayouts.map((tx) => (
                          <tr key={tx.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors">
                            <td className="py-2.5 font-mono font-bold text-neutral-300">
                              {tx.orderId}
                            </td>
                            <td className="py-2.5 text-neutral-400">
                              Mission Accepted
                            </td>
                            <td className="py-2.5 font-mono text-[11px] text-[#D70F64]">
                              {tx.txHash}
                            </td>
                            <td className="py-2.5 text-neutral-400 text-[11px]">
                              {isNaN(new Date(tx.timestamp).getTime())
                                ? tx.timestamp
                                : new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </td>
                            <td className="py-2.5 text-right font-black text-emerald-400">
                              +${tx.amount.toFixed(2)}
                            </td>
                            <td className="py-2.5 text-center">
                              <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-400 font-extrabold text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/30">
                                <Check className="w-3 h-3" />
                                Paid
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Settlement summary footer */}
              <div className={`p-3.5 rounded-2xl flex items-center justify-between text-xs font-semibold ${
                isDark ? "bg-neutral-950 border border-neutral-800" : "bg-neutral-50 border border-neutral-200"
              }`}>
                <span className="text-neutral-400">Total Bakong KHQR Settled</span>
                <span className="font-black text-sm text-emerald-400">
                  ${totalKHQRPayouts.toFixed(2)} USD
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Proof of Delivery Image Picker Modal */}
      {showPodModal && (
        <ImagePickerModal
          currentImage={podPhotoUrl}
          title="Capture Proof of Delivery (Bungalow Porch)"
          onSelectImage={(url) => {
            setPodPhotoUrl(url);
            setShowPodModal(false);
          }}
          onClose={() => setShowPodModal(false)}
        />
      )}

      {/* SOS Breakdown Modal */}
      {showSosModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div
            className="bg-neutral-900 border border-neutral-700 text-white max-w-sm w-full rounded-2xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2 text-red-500 font-black text-sm">
                <ShieldAlert className="w-5 h-5" />
                <span>Rider SOS / Scooter Emergency</span>
              </div>
              <button onClick={() => setShowSosModal(false)} className="text-neutral-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-300">
              Reporting SOS releases this delivery back to other couriers and notifies dispatch and the customer immediately.
            </p>

            <form onSubmit={handleConfirmSos} className="space-y-3">
              <div className="space-y-1.5">
                {[
                  "Stuck in beach sand",
                  "Flat tire on rocky jungle trail",
                  "Engine broke down / out of petrol",
                  "Monsoon storm / flooded path"
                ].map((reason) => (
                  <label
                    key={reason}
                    className="flex items-center gap-2 p-2 rounded-xl border border-neutral-800 bg-neutral-800/50 hover:bg-neutral-800 cursor-pointer text-xs font-medium"
                  >
                    <input
                      type="radio"
                      name="sosReason"
                      value={reason}
                      checked={sosReason === reason}
                      onChange={(e) => setSosReason(e.target.value)}
                      className="text-red-600 focus:ring-red-600"
                    />
                    <span>{reason}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-black text-xs shadow-xs"
                >
                  Send SOS & Unassign
                </button>
                <button
                  type="button"
                  onClick={() => setShowSosModal(false)}
                  className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 px-4 py-2.5 rounded-xl font-bold text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Driver KHQR Upload Modal */}
      {showKHQRModal && (
        <ImagePickerModal
          currentImage={activeDriver.khqrImage || ""}
          title={`Upload Courier KHQR for ${activeDriver.name}`}
          onSelectImage={(newQrUrl) => {
            updateDriverKHQR(activeDriver.id, newQrUrl, activeDriver.bakongAccountId);
            setSavedKHQRNotice(true);
            setTimeout(() => setSavedKHQRNotice(false), 2500);
            setShowKHQRModal(false);
          }}
          onClose={() => setShowKHQRModal(false)}
        />
      )}
    </div>
  );
};

