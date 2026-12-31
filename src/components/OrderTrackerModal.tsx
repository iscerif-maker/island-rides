import React, { useState, useEffect } from "react";
import {
  X,
  CheckCircle2,
  Clock,
  Bike,
  ChefHat,
  MessageSquare,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  FastForward,
  Star,
  AlertTriangle,
  AlertCircle,
  Camera,
  Trash2,
  Sparkles
} from "lucide-react";
import { useIslandEats } from "../state/store";
import { IslandMap } from "./IslandMap";
import { OrderStatus } from "../types";

export const OrderTrackerModal: React.FC = () => {
  const {
    state,
    setActiveOrderId,
    restaurantAcceptOrder,
    restaurantReadyForPickup,
    driverClaimOrder,
    driverPickedUpOrder,
    driverDeliveredOrder,
    advanceDriverPosition,
    cancelOrder,
    submitOrderRating
  } = useIslandEats();

  const [showReceipt, setShowReceipt] = useState(false);
  const [progressFraction, setProgressFraction] = useState(0.2);

  // Post-delivery rating state
  const [foodStars, setFoodStars] = useState(5);
  const [driverStars, setDriverStars] = useState(5);
  const [reviewNote, setReviewNote] = useState("");
  const [selectedFoodTags, setSelectedFoodTags] = useState<string[]>([]);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [whatsappToast, setWhatsappToast] = useState<string | null>(null);

  const activeOrder = state.orders.find((o) => o.id === state.activeOrderId);

  // Smoothly animate driver scooter along route when delivering
  useEffect(() => {
    if (activeOrder?.status === "delivering") {
      const interval = setInterval(() => {
        setProgressFraction((prev) => {
          const next = prev + 0.05;
          if (next >= 1) {
            clearInterval(interval);
            return 1;
          }
          advanceDriverPosition(activeOrder.id, next);
          return next;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [activeOrder?.status, activeOrder?.id]);

  if (!activeOrder) return null;

  const steps: { status: OrderStatus; label: string; subtext: string; icon: React.ReactNode }[] = [
    {
      status: "placed",
      label: "Order Placed",
      subtext: "Sent to kitchen",
      icon: <Clock className="w-4 h-4" />
    },
    {
      status: "preparing",
      label: "In Kitchen",
      subtext: activeOrder.prepTimeMinutes ? `Cooking (~${activeOrder.prepTimeMinutes}m)` : "Preparing dishes",
      icon: <ChefHat className="w-4 h-4" />
    },
    {
      status: "delivering",
      label: "On Scooter",
      subtext: activeOrder.driverName ? `${activeOrder.driverName} en route` : "On the way",
      icon: <Bike className="w-4 h-4" />
    },
    {
      status: "delivered",
      label: "Delivered",
      subtext: "At bungalow",
      icon: <CheckCircle2 className="w-4 h-4" />
    }
  ];

  const getStepIndex = (status: OrderStatus): number => {
    switch (status) {
      case "placed": return 0;
      case "preparing": return 1;
      case "ready_for_pickup": return 1; // still in kitchen handoff
      case "delivering": return 2;
      case "delivered": return 3;
      default: return 0;
    }
  };

  const currentStepIdx = getStepIndex(activeOrder.status);

  // Demo step simulator helper
  const handleSimulateNextStep = () => {
    if (activeOrder.status === "placed") {
      restaurantAcceptOrder(activeOrder.id, 20);
    } else if (activeOrder.status === "preparing") {
      restaurantReadyForPickup(activeOrder.id);
      driverClaimOrder(activeOrder.id, state.activeDriverId);
    } else if (activeOrder.status === "ready_for_pickup") {
      driverPickedUpOrder(activeOrder.id);
    } else if (activeOrder.status === "delivering") {
      driverDeliveredOrder(activeOrder.id, "https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80");
    }
  };

  const handleSimulateWhatsapp = () => {
    const text = activeOrder.status === "delivered"
      ? `💬 WhatsApp: "Island Panda: Order ${activeOrder.id} has been delivered to your bungalow porch! Enjoy your meal 🌴"`
      : activeOrder.status === "delivering"
      ? `💬 WhatsApp: "Island Panda: ${activeOrder.driverName || 'Driver'} is approaching on scooter with your food!"`
      : activeOrder.status === "preparing"
      ? `💬 WhatsApp: "Island Panda: ${activeOrder.restaurantName} accepted your order and is cooking now!"`
      : `💬 WhatsApp: "Island Panda: Order ${activeOrder.id} received! We will alert you once the stove starts."`;

    setWhatsappToast(text);
    setTimeout(() => setWhatsappToast(null), 4000);
  };

  const handleCancel = () => {
    if (confirm("Are you sure you want to cancel this order? The kitchen will be notified immediately.")) {
      cancelOrder(activeOrder.id);
    }
  };

  const handleRatingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitOrderRating(activeOrder.id, {
      foodStars,
      driverStars,
      review: reviewNote.trim() || undefined,
      foodTags: selectedFoodTags.length > 0 ? selectedFoodTags : undefined
    });
    setRatingSubmitted(true);
  };

  const whatsappLink = `https://wa.me/${(activeOrder.driverPhone || "+855962345678").replace(/[^0-9]/g, "")}?text=Hi%20${encodeURIComponent(activeOrder.driverName || "Driver")},%20regarding%20my%20Island%20order%20${activeOrder.id}%20at%20${encodeURIComponent(activeOrder.landmark)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div
        className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Card */}
        <div className={`text-white p-4 shrink-0 transition-colors ${
          activeOrder.status === "cancelled" ? "bg-neutral-800" : "bg-[#D70F64]"
        }`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🐼</span>
              <span className="text-xs font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">
                {activeOrder.id}
              </span>
            </div>
            <button
              onClick={() => setActiveOrderId(null)}
              className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
              title="Close tracker"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="text-xl font-extrabold leading-tight">
                {activeOrder.status === "cancelled"
                  ? "Order Cancelled"
                  : activeOrder.status === "delivered"
                  ? "Food Delivered! 🌴"
                  : activeOrder.status === "delivering"
                  ? "Scooter is on the way!"
                  : activeOrder.status === "preparing"
                  ? "Food is being prepared"
                  : "Order Received by Kitchen"}
              </h2>
              <p className="text-xs text-white/85 font-medium mt-0.5">
                {activeOrder.status === "cancelled"
                  ? "This order was cancelled or declined"
                  : activeOrder.estimatedDeliveryTime || "Arriving in approx 25-35 mins"}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-white/80 block">Restaurant</span>
              <span className="text-xs font-extrabold">{activeOrder.restaurantName}</span>
            </div>
          </div>
        </div>

        {/* WhatsApp Notification Simulator Toast */}
        {whatsappToast && (
          <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between animate-in slide-in-from-top duration-200">
            <span>{whatsappToast}</span>
            <button onClick={() => setWhatsappToast(null)} className="ml-2 opacity-80 hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Cancelled Banner */}
        {activeOrder.status === "cancelled" ? (
          <div className="p-4 bg-red-50 border-b border-red-200 text-xs space-y-1">
            <div className="flex items-center gap-1.5 text-red-700 font-extrabold">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span>Cancellation Notice:</span>
            </div>
            <p className="text-red-900 font-medium">
              {activeOrder.rejectionReason || "The order could not be fulfilled at this time."}
            </p>
            <p className="text-neutral-500 text-[11px] pt-1">
              No money was charged. Feel free to browse another island kitchen or try again later.
            </p>
          </div>
        ) : (
          /* 4-Step Visual Stepper (Foodpanda Iconic Look) */
          <div className="p-4 bg-white border-b border-neutral-100">
            <div className="grid grid-cols-4 gap-1 relative">
              {steps.map((step, idx) => {
                const isCompleted = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                return (
                  <div key={step.status} className="flex flex-col items-center text-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isCompleted
                          ? "bg-[#D70F64] text-white shadow-xs"
                          : "bg-neutral-100 text-neutral-400"
                      } ${isCurrent && activeOrder.status !== "delivered" ? "ring-4 ring-[#D70F64]/20 animate-pulse" : ""}`}
                    >
                      {step.icon}
                    </div>
                    <span className={`text-[10px] font-extrabold mt-1.5 leading-tight ${
                      isCompleted ? "text-neutral-900" : "text-neutral-400"
                    }`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Delay Notice Banner if added by kitchen */}
            {activeOrder.delayMinutes && activeOrder.delayMinutes > 0 ? (
              <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Kitchen Update:</strong> +{activeOrder.delayMinutes} min added due to rush/stove queue.
                </span>
              </div>
            ) : null}
          </div>
        )}

        {/* Live Island Map View & Details */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {activeOrder.status !== "cancelled" && (
            <div className="border border-neutral-200 rounded-2xl overflow-hidden shadow-xs">
              <IslandMap
                restaurants={state.restaurants.filter((r) => r.id === activeOrder.restaurantId)}
                selectedCoords={activeOrder.deliveryCoords}
                driverCoords={
                  activeOrder.status === "delivering"
                    ? activeOrder.driverLocation || activeOrder.restaurantCoords
                    : undefined
                }
                targetCoords={activeOrder.deliveryCoords}
                heightClass="h-44"
              />
            </div>
          )}

          {/* Delivery Destination Landmark & Porch Photo */}
          <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-200/70 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-neutral-500 font-bold uppercase tracking-wider text-[10px]">
                <MapPin className="w-3.5 h-3.5 text-[#D70F64]" />
                <span>Deliver To</span>
              </div>
              <span className="text-[10px] text-neutral-400 font-medium">Bungalow Spot</span>
            </div>
            <div>
              <p className="font-extrabold text-neutral-900">{activeOrder.islandArea}</p>
              <p className="text-neutral-600 mt-0.5 font-medium">{activeOrder.landmark}</p>
            </div>

            {/* Customer Dropoff Photo if provided */}
            {activeOrder.porchPhotoUrl && (
              <div className="pt-2 border-t border-neutral-200/80">
                <span className="text-[10px] font-bold text-neutral-500 uppercase block mb-1">
                  Customer Porch / Drop-off Spot Photo:
                </span>
                <div className="w-full h-28 rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100">
                  <img
                    src={activeOrder.porchPhotoUrl}
                    alt="Drop-off porch"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Proof of Delivery Photo (Shown when Delivered) */}
          {activeOrder.proofOfDeliveryPhotoUrl && (
            <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-emerald-600" />
                  <span>Courier Proof of Delivery</span>
                </span>
                <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full font-bold">
                  Verified Drop-off
                </span>
              </div>
              <div className="w-full h-40 rounded-xl overflow-hidden border border-emerald-300 bg-neutral-900">
                <img
                  src={activeOrder.proofOfDeliveryPhotoUrl}
                  alt="Proof of delivery"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[11px] text-emerald-800 text-center font-medium">
                Photo captured by driver at bungalow porch.
              </p>
            </div>
          )}

          {/* Assigned Driver Card (shown once driver claims) */}
          {activeOrder.driverName && activeOrder.status !== "cancelled" && (
            <div className="bg-emerald-50 border border-emerald-200/80 p-3.5 rounded-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
                  🛵
                </div>
                <div>
                  <h4 className="font-extrabold text-xs text-neutral-900">{activeOrder.driverName}</h4>
                  <p className="text-[11px] text-neutral-500">{activeOrder.driverScooter}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          )}

          {/* Post-Delivery Rating & Feedback Section */}
          {activeOrder.status === "delivered" && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-4 shadow-xs space-y-3">
              {activeOrder.ratings || ratingSubmitted ? (
                <div className="text-center py-2 space-y-2.5">
                  <div className="w-10 h-10 mx-auto rounded-full bg-amber-400 text-white flex items-center justify-center shadow-xs">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-sm text-neutral-900">Thank You For Your Review!</h4>
                  <p className="text-xs text-neutral-600">
                    Your rating helps island kitchens and scooter couriers deliver top-quality service.
                  </p>
                  <div className="flex justify-center gap-4 text-xs font-bold text-neutral-800 pt-1">
                    <span>🍕 Food: {activeOrder.ratings?.foodStars || foodStars}★</span>
                    <span>🛵 Courier: {activeOrder.ratings?.driverStars || driverStars}★</span>
                  </div>

                  {activeOrder.ratings?.review && (
                    <p className="text-xs italic text-neutral-600 bg-white/70 p-2.5 rounded-xl border border-amber-200">
                      "{activeOrder.ratings.review}"
                    </p>
                  )}

                  {/* Highlighted Food Tags */}
                  {(activeOrder.ratings?.foodTags || (selectedFoodTags.length > 0 ? selectedFoodTags : null)) && (
                    <div className="flex justify-center gap-1.5 flex-wrap pt-0.5">
                      {(activeOrder.ratings?.foodTags || selectedFoodTags).map((tag, idx) => (
                        <span
                          key={idx}
                          className="bg-amber-100/90 text-amber-900 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full"
                        >
                          ✨ {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Personal Restaurant Response Card */}
                  {activeOrder.ratings?.restaurantReply?.message && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-left space-y-1.5 mt-2 shadow-2xs">
                      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900">
                        <span className="flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                          Personal Response from {activeOrder.restaurantName}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-normal">
                          {activeOrder.ratings.restaurantReply.repliedAt}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 block">
                        Written by {activeOrder.ratings.restaurantReply.repliedBy || "Head Chef"}
                      </span>
                      <p className="text-xs text-neutral-800 font-medium pl-1 bg-white/70 p-2 rounded-lg border border-emerald-100 italic">
                        "{activeOrder.ratings.restaurantReply.message}"
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleRatingSubmit} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-xs text-neutral-900 uppercase tracking-wider">
                      Rate Your Island Experience
                    </h4>
                    <span className="text-[10px] text-amber-800 font-bold bg-amber-200/60 px-2 py-0.5 rounded-full">
                      Quick 10s Review
                    </span>
                  </div>

                  {/* 1. Food Quality Stars */}
                  <div className="bg-white p-3 rounded-xl border border-amber-200/60 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold text-neutral-900 block">Food Quality</span>
                      <span className="text-[10px] text-neutral-500">{activeOrder.restaurantName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFoodStars(star)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= foodStars
                                ? "text-amber-400 fill-amber-400"
                                : "text-neutral-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Driver Speed & Courtesy Stars */}
                  <div className="bg-white p-3 rounded-xl border border-amber-200/60 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold text-neutral-900 block">Courier Delivery</span>
                      <span className="text-[10px] text-neutral-500">{activeOrder.driverName || "Scooter Courier"}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setDriverStars(star)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= driverStars
                                ? "text-amber-400 fill-amber-400"
                                : "text-neutral-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Food Highlights Tags */}
                  <div>
                    <span className="text-[10px] font-bold text-neutral-600 block mb-1">
                      Highlight What You Liked:
                    </span>
                    <div className="flex items-center gap-1 flex-wrap">
                      {["Super Fresh", "Cooked Perfectly", "Generous Portion", "Great Spices", "Arrived Hot"].map((tag) => {
                        const isSelected = selectedFoodTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              setSelectedFoodTags((prev) =>
                                isSelected ? prev.filter((t) => t !== tag) : [...prev, tag]
                              );
                            }}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border transition-all ${
                              isSelected
                                ? "bg-amber-400 border-amber-500 text-amber-950 shadow-2xs"
                                : "bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300"
                            }`}
                          >
                            {isSelected ? "✓ " : "+ "}{tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional comment */}
                  <input
                    type="text"
                    placeholder="Leave a short comment on the food (optional)..."
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
                  />

                  <button
                    type="submit"
                    className="w-full bg-[#D70F64] hover:bg-[#c20c58] text-white py-2.5 rounded-xl font-extrabold text-xs shadow-sm transition-all active:scale-98"
                  >
                    Submit Food & Delivery Review
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Collapsible Receipt Breakdown */}
          <div className="border border-neutral-200 rounded-2xl overflow-hidden">
            <button
              onClick={() => setShowReceipt(!showReceipt)}
              className="w-full p-3 bg-white flex items-center justify-between text-xs font-bold text-neutral-800"
            >
              <span>Order Receipt ({activeOrder.items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <div className="flex items-center gap-1 text-neutral-500">
                <span>${activeOrder.total.toFixed(2)}</span>
                {showReceipt ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {showReceipt && (
              <div className="p-3 bg-neutral-50 border-t border-neutral-100 text-xs space-y-2">
                {activeOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-neutral-700">
                    <div>
                      <span className="font-bold">{item.quantity}x</span> {item.menuItem.name}
                      {item.selectedOptions.length > 0 && (
                        <div className="text-[10px] text-neutral-400">
                          {item.selectedOptions.map((o) => o.choiceName).join(", ")}
                        </div>
                      )}
                    </div>
                    <span className="font-semibold">${item.itemTotal.toFixed(2)}</span>
                  </div>
                ))}

                <div className="pt-2 border-t border-neutral-200 flex justify-between text-neutral-500">
                  <span>Subtotal</span>
                  <span>${activeOrder.subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-neutral-500">
                  <span>Delivery Fee</span>
                  <span>${activeOrder.deliveryFee.toFixed(2)}</span>
                </div>

                {activeOrder.courierTip && activeOrder.courierTip > 0 ? (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Courier Tip</span>
                    <span>+${activeOrder.courierTip.toFixed(2)}</span>
                  </div>
                ) : null}

                <div className="flex justify-between text-neutral-500">
                  <span>Service Fee</span>
                  <span>${(activeOrder.serviceFee || 0.25).toFixed(2)}</span>
                </div>

                <div className="pt-2 border-t border-neutral-200 flex justify-between font-extrabold text-neutral-900 text-sm">
                  <span>Total</span>
                  <span>${activeOrder.total.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-neutral-500 pt-1">
                  <span>Payment Method</span>
                  <span className="font-bold uppercase text-neutral-800">
                    {activeOrder.paymentMethod === "stripe"
                      ? `Stripe Card (${activeOrder.stripePayment?.cardBrand || "Visa"} •• ${activeOrder.stripePayment?.last4 || "4242"})`
                      : activeOrder.paymentMethod === "qr"
                      ? "Bakong KHQR"
                      : "Cash on Delivery"}
                  </span>
                </div>

                {activeOrder.stripePayment && (
                  <div className="p-2 bg-[#635BFF]/10 rounded-lg text-[#635BFF] font-semibold text-[11px] border border-[#635BFF]/20 flex items-center justify-between">
                    <span>💳 Paid via Stripe (Auth Succeeded)</span>
                    <span className="font-mono text-[9px] opacity-80">{activeOrder.stripePayment.paymentIntentId.slice(0, 16)}...</span>
                  </div>
                )}

                {activeOrder.changeRequestedFor && (
                  <div className="p-2 bg-amber-50 rounded-lg text-amber-900 font-medium text-[11px] border border-amber-200">
                    💵 Change requested for ${activeOrder.changeRequestedFor.toFixed(2)} (Rider will bring ${(activeOrder.changeRequestedFor - activeOrder.total).toFixed(2)} change).
                  </div>
                )}

                <div className="flex justify-between text-neutral-400 text-[11px] pt-1">
                  <span>Eco Cutlery</span>
                  <span>{activeOrder.ecoCutlery ? "No plastic (Requested)" : "Include cutlery"}</span>
                </div>
              </div>
            )}
          </div>

          {/* Customer Cancel Button (only while order is placed) */}
          {activeOrder.status === "placed" && (
            <button
              onClick={handleCancel}
              className="w-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-600" />
              <span>Cancel Order</span>
            </button>
          )}
        </div>

        {/* Bottom Demo Simulator Bar & WhatsApp Simulator */}
        <div className="p-3 bg-neutral-100 border-t border-neutral-200 flex items-center justify-between gap-2">
          <button
            onClick={handleSimulateWhatsapp}
            className="flex items-center gap-1 bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-300 text-xs font-semibold py-1.5 px-2.5 rounded-lg transition-colors"
            title="Simulate WhatsApp notification received"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">WhatsApp Ping</span>
          </button>

          {activeOrder.status !== "delivered" && activeOrder.status !== "cancelled" && (
            <button
              onClick={handleSimulateNextStep}
              className="flex items-center gap-1 bg-neutral-800 hover:bg-neutral-900 text-white text-xs font-bold py-1.5 px-3 rounded-lg transition-colors shadow-xs active:scale-95 ml-auto"
            >
              <FastForward className="w-3.5 h-3.5 text-amber-400" />
              <span>Simulate Next Step</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

