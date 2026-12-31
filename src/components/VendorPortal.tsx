import React, { useState, useRef, useEffect } from "react";
import {
  ChefHat,
  Bell,
  Check,
  X,
  Clock,
  MapPin,
  Volume2,
  DollarSign,
  Settings,
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  Camera,
  Printer,
  Flame,
  AlertTriangle,
  BellOff,
  Bike,
  CheckCircle2,
  QrCode,
  CreditCard,
  ArrowRight,
  Eye,
  Languages,
  Image as ImageIcon,
  Info,
  Star,
  MessageSquare,
  Send,
  ThumbsUp,
  Filter
} from "lucide-react";
import { useIslandEats } from "../state/store";
import { playOrderAlertChime } from "../utils/audioAlert";
import { EditRestaurantModal } from "./EditRestaurantModal";
import { EditMenuItemModal } from "./EditMenuItemModal";
import { ImagePickerModal } from "./ImagePickerModal";
import { MenuItem, Order, CartItem, KDSLanguageMode } from "../types";
import {
  getKhmerDishName,
  getKhmerChoiceName,
  translateInstructionToKhmer,
  KDS_I18N
} from "../utils/khmerTranslation";

export const VendorPortal: React.FC = () => {
  const {
    state,
    setVendorRestaurantId,
    restaurantAcceptOrder,
    restaurantReadyForPickup,
    restaurantStopSiren,
    restaurantExtendDelay,
    restaurantRejectOrder,
    toggleRestaurantBusyMode,
    toggleItemAvailability,
    toggleRestaurantOpen,
    updateRestaurantProfile,
    updateRestaurantKHQR,
    addMenuCategory,
    updateMenuCategory,
    deleteMenuCategory,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    replyToOrderReview
  } = useIslandEats();

  const [activeTab, setActiveTab] = useState<"orders" | "menu" | "reviews" | "khqr" | "reconciliation">("orders");
  const [selectedPrepTime, setSelectedPrepTime] = useState<number>(20);

  // Review & Feedback State
  const [reviewFilter, setReviewFilter] = useState<"all" | "unreplied" | "5star" | "attention">("all");
  const [editingReplyOrderId, setEditingReplyOrderId] = useState<string | null>(null);
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [repliedByRole, setRepliedByRole] = useState<string>("Head Chef & Manager");
  const [replySuccessOrderId, setReplySuccessOrderId] = useState<string | null>(null);

  // KDS Dual Language & Visual Picture state
  const [kdsLang, setKdsLang] = useState<KDSLanguageMode>("dual");
  const [showPictures, setShowPictures] = useState<boolean>(true);
  const [inspectDish, setInspectDish] = useState<{
    item: CartItem;
    menuItem: MenuItem;
  } | null>(null);

  // Screen WakeLock State
  const [isWakeLockActive, setIsWakeLockActive] = useState(false);
  const wakeLockSentinelRef = useRef<any>(null);

  // KHQR management state
  const [showKHQRUploadModal, setShowKHQRUploadModal] = useState(false);
  const [bakongIdInput, setBakongIdInput] = useState("");
  const [savedKHQRNotice, setSavedKHQRNotice] = useState(false);

  // Management modals state
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editingItem, setEditingItem] = useState<{
    item: MenuItem | null;
    categoryId: string;
  } | null>(null);

  // Chit print preview modal
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);

  // Reject order modal
  const [rejectingOrder, setRejectingOrder] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState("86'd / Out of key ingredients");
  const [customRejectReason, setCustomRejectReason] = useState("");

  // Cash settled confirmation toast
  const [settleToast, setSettleToast] = useState<string | null>(null);

  // New category inline input
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCatName, setNewCatName] = useState("");

  const currentRestaurant =
    state.restaurants.find((r) => r.id === state.vendorRestaurantId) || state.restaurants[0];

  const incomingOrders = state.orders.filter(
    (o) => o.restaurantId === currentRestaurant.id && o.status === "placed"
  );
  const cookingOrders = state.orders.filter(
    (o) =>
      o.restaurantId === currentRestaurant.id &&
      (o.status === "preparing" || o.status === "ready_for_pickup")
  );
  const completedOrders = state.orders.filter(
    (o) => o.restaurantId === currentRestaurant.id && o.status === "delivered"
  );

  const todayRevenue = completedOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const myPayouts = state.khqrPayouts.filter((p) => p.recipientId === currentRestaurant.id);

  // Review & Feedback computations
  const restaurantReviews = state.orders.filter(
    (o) => o.restaurantId === currentRestaurant.id && o.ratings
  );
  const unrepliedReviews = restaurantReviews.filter(
    (o) => !o.ratings?.restaurantReply?.message
  );
  const fiveStarReviews = restaurantReviews.filter(
    (o) => (o.ratings?.foodStars || 0) === 5
  );
  const attentionReviews = restaurantReviews.filter(
    (o) => (o.ratings?.foodStars || 0) <= 3
  );
  const avgFoodRating =
    restaurantReviews.length > 0
      ? (
          restaurantReviews.reduce((sum, r) => sum + (r.ratings?.foodStars || 5), 0) /
          restaurantReviews.length
        ).toFixed(1)
      : currentRestaurant.rating.toFixed(1);

  const filteredReviews = restaurantReviews.filter((o) => {
    if (reviewFilter === "unreplied") return !o.ratings?.restaurantReply?.message;
    if (reviewFilter === "5star") return (o.ratings?.foodStars || 0) === 5;
    if (reviewFilter === "attention") return (o.ratings?.foodStars || 0) <= 3;
    return true;
  });

  // WakeLock API toggle for kitchen tablet
  const handleToggleWakeLock = async () => {
    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) {
      alert("Screen WakeLock is not supported in this browser. Please keep tablet screen setting to Never Sleep.");
      return;
    }

    if (isWakeLockActive) {
      if (wakeLockSentinelRef.current) {
        try {
          await wakeLockSentinelRef.current.release();
        } catch (e) {
          console.warn(e);
        }
        wakeLockSentinelRef.current = null;
      }
      setIsWakeLockActive(false);
    } else {
      try {
        const sentinel = await (navigator as any).wakeLock.request("screen");
        wakeLockSentinelRef.current = sentinel;
        setIsWakeLockActive(true);
        sentinel.addEventListener("release", () => {
          setIsWakeLockActive(false);
        });
      } catch (err: any) {
        console.warn("WakeLock request failed:", err);
      }
    }
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addMenuCategory(currentRestaurant.id, newCatName.trim());
    setNewCatName("");
    setShowAddCategory(false);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingOrder) return;
    const finalReason = rejectReason === "other" ? customRejectReason.trim() || "Kitchen unavailable" : rejectReason;
    restaurantRejectOrder(rejectingOrder.id, finalReason);
    setRejectingOrder(null);
    setCustomRejectReason("");
  };

  const handleMarkSettled = (driverName: string) => {
    setSettleToast(`Cash settlement recorded for ${driverName}`);
    setTimeout(() => setSettleToast(null), 3000);
  };

  return (
    <div className="pb-24 max-w-5xl mx-auto px-4 pt-4">
      {/* Persistent Looping Siren Alert Banner */}
      {(state.isSirenActive || incomingOrders.length > 0) && (
        <div className="mb-4 bg-red-600 text-white p-3.5 rounded-2xl shadow-lg flex flex-wrap items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <span className="text-2xl animate-bounce">🚨</span>
            <div>
              <h4 className="font-black text-sm uppercase tracking-wider">
                New Order Waiting! ({incomingOrders.length})
              </h4>
              <p className="text-xs text-red-100 font-medium">
                Siren is sounding continuously until acknowledged or accepted.
              </p>
            </div>
          </div>

          <button
            onClick={() => restaurantStopSiren()}
            className="bg-white hover:bg-neutral-100 text-red-700 px-4 py-2 rounded-xl text-xs font-black shadow-md flex items-center gap-1.5 transition-all active:scale-95"
          >
            <BellOff className="w-4 h-4" />
            <span>Silence Siren Alarm</span>
          </button>
        </div>
      )}

      {/* Settlement Toast */}
      {settleToast && (
        <div className="mb-4 bg-emerald-600 text-white p-3 rounded-xl text-xs font-bold flex items-center justify-between animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{settleToast}</span>
          </div>
          <button onClick={() => setSettleToast(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Restaurant Selector & Status Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 shadow-xs mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#D70F64]/10 text-[#D70F64] flex items-center justify-center font-bold">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                Kitchen Portal
              </span>
              <button
                onClick={() => playOrderAlertChime()}
                className="text-[10px] bg-neutral-100 hover:bg-neutral-200 text-neutral-600 px-2 py-0.5 rounded-full flex items-center gap-1 font-semibold"
                title="Test sound alert chime"
              >
                <Volume2 className="w-3 h-3 text-[#D70F64]" />
                <span>Test Chime</span>
              </button>
            </div>

            {/* Restaurant Selector */}
            <select
              value={currentRestaurant.id}
              onChange={(e) => setVendorRestaurantId(e.target.value)}
              className="font-extrabold text-base text-neutral-900 bg-transparent border-b border-dashed border-neutral-300 focus:outline-hidden py-0.5"
            >
              {state.restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.islandArea})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Store Profile & Status Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* WakeLock Tablet Toggle */}
          <button
            onClick={handleToggleWakeLock}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors border ${
              isWakeLockActive
                ? "bg-amber-100 text-amber-900 border-amber-300"
                : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border-neutral-200"
            }`}
            title="Keeps kitchen tablet screen from turning off"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isWakeLockActive ? "bg-amber-500 animate-pulse" : "bg-neutral-400"
              }`}
            />
            <span>{isWakeLockActive ? "Screen Awake ON" : "Screen Awake OFF"}</span>
          </button>

          {/* Busy Mode Toggle */}
          <button
            onClick={() => toggleRestaurantBusyMode(currentRestaurant.id)}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors border ${
              currentRestaurant.isBusyMode
                ? "bg-orange-500 text-white border-orange-600 shadow-xs"
                : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border-neutral-200"
            }`}
            title="Adds +15m buffer during rush hours"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{currentRestaurant.isBusyMode ? "Rush Mode (+15m)" : "Normal Pace"}</span>
          </button>

          {/* Profile Modal Trigger */}
          <button
            onClick={() => setShowEditProfileModal(true)}
            className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors border border-neutral-200"
          >
            <Settings className="w-3.5 h-3.5 text-[#D70F64]" />
            <span>Hours & Info</span>
          </button>

          {/* Pause / Open Toggle */}
          <button
            onClick={() => toggleRestaurantOpen(currentRestaurant.id)}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors ${
              currentRestaurant.isOpen
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-red-50 text-red-800 border border-red-200"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                currentRestaurant.isOpen ? "bg-emerald-500 animate-pulse" : "bg-red-500"
              }`}
            />
            <span>{currentRestaurant.isOpen ? "Kitchen Open" : "Paused"}</span>
          </button>

          <div className="text-right pl-2 border-l border-neutral-200 hidden sm:block">
            <span className="text-[10px] uppercase font-bold text-neutral-400 block">Today Sales</span>
            <span className="text-sm font-black text-neutral-900">${todayRevenue.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab("orders")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === "orders"
              ? "bg-[#D70F64] text-white shadow-xs"
              : "bg-white text-neutral-600 border border-neutral-200"
          }`}
        >
          <span>Live Kitchen Queue</span>
          {incomingOrders.length > 0 && (
            <span className="bg-white text-[#D70F64] px-1.5 py-0.2 rounded-full text-[10px] font-black animate-bounce">
              {incomingOrders.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("menu")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === "menu"
              ? "bg-[#D70F64] text-white shadow-xs"
              : "bg-white text-neutral-600 border border-neutral-200"
          }`}
        >
          <span>Menu & Photo Editor</span>
          <span className="text-[10px] bg-neutral-100 text-neutral-600 px-1.5 py-0.2 rounded font-semibold">
            {currentRestaurant.categories.reduce((s, c) => s + c.items.length, 0)} items
          </span>
        </button>

        <button
          onClick={() => setActiveTab("reviews")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === "reviews"
              ? "bg-[#D70F64] text-white shadow-xs"
              : "bg-white text-neutral-600 border border-neutral-200"
          }`}
        >
          <Star className="w-3.5 h-3.5 fill-current text-amber-400" />
          <span>Guest Reviews & Feedback</span>
          {unrepliedReviews.length > 0 ? (
            <span className="bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-full text-[10px] font-black animate-pulse">
              {unrepliedReviews.length} new
            </span>
          ) : (
            <span className="text-[10px] bg-neutral-100 text-neutral-600 px-1.5 py-0.2 rounded font-semibold">
              {restaurantReviews.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("khqr")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === "khqr"
              ? "bg-[#D70F64] text-white shadow-xs"
              : "bg-white text-neutral-600 border border-neutral-200"
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>My KHQR & Instant Payouts</span>
          {myPayouts.length > 0 && (
            <span className="bg-emerald-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-black">
              ${myPayouts.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("reconciliation")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
            activeTab === "reconciliation"
              ? "bg-[#D70F64] text-white shadow-xs"
              : "bg-white text-neutral-600 border border-neutral-200"
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          <span>Driver Cash Settlement</span>
        </button>
      </div>

      {/* Tab 1: Orders Queue */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          {/* KDS Control Toolbar: Dual Language Switcher & Dish Picture Mode */}
          <div className="bg-white p-3 rounded-2xl border border-neutral-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#D70F64]/10 flex items-center justify-center text-[#D70F64]">
                <Languages className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-black text-neutral-400 block tracking-wider">
                  KDS Language / ភាសាក្នុងផ្ទះបាយ
                </span>
                <div className="flex items-center gap-1 mt-0.5">
                  <button
                    type="button"
                    onClick={() => setKdsLang("dual")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      kdsLang === "dual"
                        ? "bg-[#D70F64] text-white shadow-2xs"
                        : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                    }`}
                  >
                    🇰🇭/🇬🇧 Dual (EN + ខ្មែរ)
                  </button>
                  <button
                    type="button"
                    onClick={() => setKdsLang("khmer")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold font-khmer transition-all ${
                      kdsLang === "khmer"
                        ? "bg-emerald-600 text-white shadow-2xs"
                        : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                    }`}
                  >
                    🇰🇭 ខ្មែរ (Khmer Primary)
                  </button>
                  <button
                    type="button"
                    onClick={() => setKdsLang("english")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      kdsLang === "english"
                        ? "bg-neutral-800 text-white shadow-2xs"
                        : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                    }`}
                  >
                    🇬🇧 English
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPictures(!showPictures)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
                  showPictures
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-neutral-100 text-neutral-600 border-neutral-200"
                }`}
                title="Toggle dish photos on kitchen tickets"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{showPictures ? "🖼️ Dish Photos: ON" : "Compact Rail (No Photos)"}</span>
              </button>
            </div>
          </div>

          {/* Incoming Orders Alert Section */}
          <div>
            <h3 className="text-xs font-extrabold text-neutral-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-[#D70F64]" />
              <span>
                {kdsLang === "khmer"
                  ? `ការបញ្ជាទិញថ្មីរង់ចាំទទួល (${incomingOrders.length})`
                  : kdsLang === "dual"
                  ? `Incoming Orders / ការបញ្ជាទិញថ្មី (${incomingOrders.length})`
                  : `Incoming Orders Needing Acceptance (${incomingOrders.length})`}
              </span>
            </h3>

            {incomingOrders.length === 0 ? (
              <div className="bg-white p-6 rounded-2xl border border-dashed border-neutral-300 text-center text-xs text-neutral-400">
                {kdsLang === "khmer"
                  ? "គ្មានការបញ្ជាទិញថ្មីនៅពេលនេះទេ។"
                  : "No new pending orders at this moment."}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {incomingOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white border-2 border-[#D70F64] rounded-2xl p-4 shadow-md space-y-3 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 bg-[#D70F64] text-white text-[10px] font-black px-2.5 py-0.5 rounded-bl-xl uppercase tracking-wider animate-pulse font-khmer">
                      {kdsLang === "khmer" ? "ការបញ្ជាទិញថ្មី!" : "New Order!"}
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-extrabold text-sm text-neutral-900">{order.id}</span>
                        <p className="text-xs text-neutral-500">{order.createdAt} • {order.customerName}</p>
                      </div>
                      <div className="text-right pr-16">
                        <span className="text-xs font-bold text-neutral-400 block">
                          {kdsLang === "khmer" ? "ប្រាក់ទូទាត់" : "Payout"}
                        </span>
                        <span className="text-sm font-black text-neutral-900">${order.subtotal.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Landmark */}
                    <div className="bg-amber-50 p-2 rounded-xl text-xs text-amber-900 border border-amber-200">
                      <strong>{kdsLang === "khmer" ? "ទិសដៅដឹក:" : "Destination:"}</strong> {order.islandArea} — {order.landmark}
                    </div>

                    {/* Dishes checklist */}
                    <div className="bg-neutral-50 p-3 rounded-xl divide-y divide-neutral-100 text-xs">
                      {order.items.map((item) => (
                        <div key={item.id} className="py-2 first:pt-0 last:pb-0 flex items-start gap-3">
                          {/* Dish Picture with Tap-to-Zoom */}
                          {showPictures && item.menuItem.image && (
                            <div
                              onClick={() => setInspectDish({ item, menuItem: item.menuItem })}
                              className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-neutral-200 border border-neutral-300 relative cursor-pointer group shadow-2xs hover:ring-2 hover:ring-[#D70F64] transition-all"
                              title="Tap to inspect plating & specs / ចុចដើម្បីពិនិត្យការរៀបចំចាន"
                            >
                              <img
                                src={item.menuItem.image}
                                alt={item.menuItem.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                              />
                              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity pointer-events-none">
                                <Eye className="w-3.5 h-3.5" />
                              </div>
                            </div>
                          )}

                          {/* Dish Name & Modifiers */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="flex items-baseline gap-1.5 flex-wrap">
                                <span className="font-black text-neutral-900">{item.quantity}x</span>
                                {kdsLang === "khmer" ? (
                                  <>
                                    <span className="font-black text-xs text-neutral-900 font-khmer">
                                      {getKhmerDishName(item.menuItem.name, item.menuItem.nameKhmer)}
                                    </span>
                                    <span className="text-[10px] text-neutral-500 font-medium">
                                      ({item.menuItem.name})
                                    </span>
                                  </>
                                ) : kdsLang === "dual" ? (
                                  <>
                                    <span className="font-bold text-neutral-800">{item.menuItem.name}</span>
                                    <span className="text-xs font-bold text-emerald-800 font-khmer">
                                      / {getKhmerDishName(item.menuItem.name, item.menuItem.nameKhmer)}
                                    </span>
                                  </>
                                ) : (
                                  <span className="font-bold text-neutral-800">{item.menuItem.name}</span>
                                )}
                              </div>
                              <span className="font-bold text-neutral-700 shrink-0">${item.itemTotal.toFixed(2)}</span>
                            </div>

                            {/* Selected Options / Modifiers */}
                            {item.selectedOptions.length > 0 && (
                              <div className="text-[11px] text-[#D70F64] font-semibold mt-0.5 space-y-0.5">
                                {item.selectedOptions.map((o, idx) => {
                                  const khChoice = getKhmerChoiceName(o.choiceName, o.choiceNameKhmer);
                                  return (
                                    <div key={idx} className="flex items-center gap-1">
                                      <span>•</span>
                                      {kdsLang === "english" ? (
                                        <span>{o.choiceName}</span>
                                      ) : kdsLang === "khmer" ? (
                                        <span className="font-khmer">{khChoice}</span>
                                      ) : (
                                        <span>
                                          {o.choiceName}{" "}
                                          <span className="text-emerald-700 font-khmer">({khChoice})</span>
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Special Instructions / Notes */}
                            {item.specialInstructions && (
                              <div className="mt-1 bg-amber-50/90 p-1.5 rounded-lg border border-amber-200 text-[11px] text-amber-900">
                                <span className="font-bold">
                                  {kdsLang === "khmer" ? "ចំណាំ: " : kdsLang === "dual" ? "Note / ចំណាំ: " : "Note: "}
                                </span>
                                <span>"{item.specialInstructions}"</span>
                                {(kdsLang === "dual" || kdsLang === "khmer") &&
                                  translateInstructionToKhmer(item.specialInstructions) && (
                                    <span className="block text-emerald-800 font-khmer font-bold mt-0.5">
                                      ➔ {translateInstructionToKhmer(item.specialInstructions)}
                                    </span>
                                  )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Prep time selection & Action buttons */}
                    <div className="pt-2 border-t border-neutral-100 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-neutral-600">
                          {kdsLang === "khmer" ? "ប៉ាន់ស្មានពេលចម្អិន:" : "Estimated Kitchen Prep:"}
                        </span>
                        <div className="flex gap-1.5">
                          {[15, 20, 30, 45].map((mins) => (
                            <button
                              key={mins}
                              type="button"
                              onClick={() => setSelectedPrepTime(mins)}
                              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                selectedPrepTime === mins
                                  ? "bg-[#D70F64] text-white"
                                  : "bg-neutral-100 text-neutral-600"
                              }`}
                            >
                              {mins}m
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPrintingOrder(order)}
                          className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 p-2.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors border border-neutral-200"
                          title="Print 58mm/80mm thermal receipt chit"
                        >
                          <Printer className="w-4 h-4 text-neutral-700" />
                          <span className="hidden sm:inline">Chit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setRejectingOrder(order)}
                          className="bg-red-50 hover:bg-red-100 text-red-700 p-2.5 rounded-xl text-xs font-bold transition-colors border border-red-200"
                          title="Decline / Reject order"
                        >
                          <X className="w-4 h-4 text-red-600" />
                          <span className="hidden sm:inline">
                            {kdsLang === "khmer" ? "បដិសេធ" : "Decline"}
                          </span>
                        </button>

                        <button
                          onClick={() => restaurantAcceptOrder(order.id, selectedPrepTime)}
                          className="flex-1 bg-[#D70F64] hover:bg-[#c20c58] text-white py-2.5 rounded-xl font-extrabold text-xs shadow-md transition-all active:scale-98 flex items-center justify-center gap-1.5 font-khmer"
                        >
                          <Check className="w-4 h-4" />
                          <span>
                            {kdsLang === "khmer"
                              ? `ទទួល & ចម្អិន (~${selectedPrepTime}នាទី)`
                              : kdsLang === "dual"
                              ? `Accept & Cook / ទទួល (~${selectedPrepTime}m)`
                              : `Accept & Cook (~${selectedPrepTime}m)`}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Kitchen Orders (Cooking & Ready for Pickup) */}
          <div className="pt-4">
            <h3 className="text-xs font-extrabold text-neutral-500 uppercase tracking-wider mb-2.5">
              {kdsLang === "khmer"
                ? `កំពុងចម្អិន & រួចរាល់សម្រាប់អ្នកដឹក (${cookingOrders.length})`
                : kdsLang === "dual"
                ? `Cooking & Ready / កំពុងចម្អិន (${cookingOrders.length})`
                : `Cooking & Ready for Driver (${cookingOrders.length})`}
            </h3>

            {cookingOrders.length === 0 ? (
              <div className="bg-white p-6 rounded-2xl border border-neutral-200 text-center text-xs text-neutral-400">
                {kdsLang === "khmer"
                  ? "គ្មានការបញ្ជាទិញកំពុងចម្អិនក្នុងផ្ទះបាយទេ។"
                  : "No active orders in the kitchen."}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cookingOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-extrabold text-sm text-neutral-900">{order.id}</span>
                        <p className="text-xs text-neutral-500">{order.customerName}</p>
                      </div>
                      <span
                        className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider font-khmer ${
                          order.status === "ready_for_pickup"
                            ? "bg-amber-100 text-amber-900 animate-pulse"
                            : "bg-blue-50 text-blue-800"
                        }`}
                      >
                        {order.status === "ready_for_pickup"
                          ? kdsLang === "khmer"
                            ? "រង់ចាំអ្នកដឹកមកយក"
                            : kdsLang === "dual"
                            ? "Waiting Driver / រង់ចាំអ្នកដឹក"
                            : "Waiting for Driver"
                          : kdsLang === "khmer"
                          ? "កំពុងចម្អិនលើចង្ក្រាន"
                          : kdsLang === "dual"
                          ? "Cooking / កំពុងចម្អិន"
                          : "Cooking on Stove"}
                      </span>
                    </div>

                    {/* Dish summary with thumbnails and dual-language */}
                    <div className="text-xs text-neutral-700 bg-neutral-50 p-2.5 rounded-xl divide-y divide-neutral-100">
                      {order.items.map((i) => (
                        <div key={i.id} className="py-1.5 first:pt-0 last:pb-0 flex items-start gap-2.5">
                          {showPictures && i.menuItem.image && (
                            <div
                              onClick={() => setInspectDish({ item: i, menuItem: i.menuItem })}
                              className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-neutral-200 border border-neutral-300 relative cursor-pointer group hover:ring-2 hover:ring-emerald-500 transition-all"
                              title="Tap to view plating spec / ពិនិត្យការរៀបចំចាន"
                            >
                              <img
                                src={i.menuItem.image}
                                alt={i.menuItem.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                              />
                              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity pointer-events-none">
                                <Eye className="w-3 h-3" />
                              </div>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-1.5 flex-wrap">
                              <strong className="text-neutral-900">{i.quantity}x</strong>
                              {kdsLang === "khmer" ? (
                                <span className="font-bold text-neutral-900 font-khmer">
                                  {getKhmerDishName(i.menuItem.name, i.menuItem.nameKhmer)}
                                </span>
                              ) : kdsLang === "dual" ? (
                                <span>
                                  <span className="font-semibold text-neutral-800">{i.menuItem.name}</span>{" "}
                                  <span className="text-emerald-800 font-bold font-khmer">
                                    / {getKhmerDishName(i.menuItem.name, i.menuItem.nameKhmer)}
                                  </span>
                                </span>
                              ) : (
                                <span className="font-semibold text-neutral-800">{i.menuItem.name}</span>
                              )}
                            </div>
                            {i.selectedOptions.length > 0 && (
                              <p className="text-[10px] text-[#D70F64] font-medium mt-0.5">
                                {i.selectedOptions
                                  .map((o) =>
                                    kdsLang === "khmer"
                                      ? getKhmerChoiceName(o.choiceName, o.choiceNameKhmer)
                                      : kdsLang === "dual"
                                      ? `${o.choiceName} (${getKhmerChoiceName(o.choiceName, o.choiceNameKhmer)})`
                                      : o.choiceName
                                  )
                                  .join(", ")}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Actions: Chit, +10m Rush delay, Ready button */}
                    <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={() => setPrintingOrder(order)}
                        className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 p-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors border border-neutral-200"
                        title="Print thermal chit"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span className="text-[11px]">Chit</span>
                      </button>

                      {order.status === "preparing" && (
                        <button
                          type="button"
                          onClick={() => restaurantExtendDelay(order.id, 10)}
                          className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 font-khmer"
                          title="Add +10 mins delay due to stove rush"
                        >
                          <Clock className="w-3.5 h-3.5 text-amber-700" />
                          <span className="text-[11px]">
                            {kdsLang === "khmer"
                              ? "+១០នាទី"
                              : kdsLang === "dual"
                              ? "+10m Rush / ពន្យារ"
                              : "+10m Rush"}
                          </span>
                        </button>
                      )}

                      {order.status === "preparing" && (
                        <button
                          onClick={() => restaurantReadyForPickup(order.id)}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 font-khmer"
                        >
                          <Check className="w-4 h-4" />
                          <span>
                            {kdsLang === "khmer"
                              ? "ម្ហូបរួចរាល់! ហៅអ្នកដឹក"
                              : kdsLang === "dual"
                              ? "Food Ready! / ម្ហូបរួចរាល់"
                              : "Food Ready! Call Driver"}
                          </span>
                        </button>
                      )}
                    </div>

                    {order.status === "ready_for_pickup" && (
                      <div className="p-2.5 bg-amber-50 rounded-xl text-xs text-amber-900 font-medium text-center border border-amber-200 font-khmer">
                        {kdsLang === "khmer"
                          ? "ម្ហូបបានខ្ចប់រួចរាល់។ កំពុងរង់ចាំអ្នកដឹកម៉ូតូមកយក..."
                          : "Order packed. Waiting for driver motorbike arrival..."}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Menu, Stock & Photo Editor */}
      {activeTab === "menu" && (
        <div className="space-y-6">
          {/* Restaurant Profile Summary Card */}
          <div className="bg-white rounded-3xl border border-neutral-200/80 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0">
                <img
                  src={currentRestaurant.heroImage}
                  alt={currentRestaurant.name}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setShowEditProfileModal(true)}
                  className="absolute inset-0 bg-black/40 hover:bg-black/60 text-white flex flex-col items-center justify-center text-[10px] font-bold opacity-0 hover:opacity-100 transition-opacity"
                >
                  <Camera className="w-4 h-4 mb-0.5" />
                  <span>Change</span>
                </button>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-lg text-neutral-900 leading-tight">
                    {currentRestaurant.name}
                  </h3>
                  <span className="text-[11px] font-bold text-[#D70F64] bg-[#D70F64]/10 px-2 py-0.5 rounded">
                    📍 {currentRestaurant.islandArea}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">{currentRestaurant.tagline}</p>

                <div className="flex items-center gap-3 mt-2 text-xs font-semibold text-neutral-600 flex-wrap">
                  <span className="flex items-center gap-1 text-neutral-800 font-bold">
                    <Clock className="w-3.5 h-3.5 text-[#D70F64]" />
                    <span>
                      {currentRestaurant.openingHours?.openTime || "10:00 AM"} –{" "}
                      {currentRestaurant.openingHours?.closeTime || "10:00 PM"} (
                      {currentRestaurant.openingHours?.daysOpen || "Daily"})
                    </span>
                  </span>
                  <span>•</span>
                  <span>Prep: {currentRestaurant.deliveryTimeMin}-{currentRestaurant.deliveryTimeMax}m</span>
                  <span>•</span>
                  <span>Delivery: \$${currentRestaurant.deliveryFee.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowEditProfileModal(true)}
                className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-neutral-200"
              >
                <Edit2 className="w-3.5 h-3.5 text-[#D70F64]" />
                <span>Edit Profile, Photo & Hours</span>
              </button>

              <button
                onClick={() =>
                  setEditingItem({
                    item: null,
                    categoryId: currentRestaurant.categories[0]?.id || ""
                  })
                }
                className="bg-[#D70F64] hover:bg-[#c20c58] text-white px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add New Dish</span>
              </button>
            </div>
          </div>

          {/* Add Category Section */}
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-neutral-900">
              Menu Categories ({currentRestaurant.categories.length})
            </h3>

            {!showAddCategory ? (
              <button
                onClick={() => setShowAddCategory(true)}
                className="text-[#D70F64] hover:underline text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Category</span>
              </button>
            ) : (
              <form onSubmit={handleCreateCategory} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Category Name (e.g. Cocktails)"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="bg-white border border-neutral-300 rounded-xl px-3 py-1.5 text-xs font-medium focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
                  autoFocus
                />
                <button
                  type="submit"
                  className="bg-[#D70F64] text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddCategory(false)}
                  className="text-neutral-400 hover:text-neutral-600 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Categories & Dish Cards */}
          <div className="space-y-6">
            {currentRestaurant.categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-white rounded-3xl border border-neutral-200/80 p-5 shadow-xs space-y-4"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-base text-neutral-900">{cat.name}</h4>
                    <span className="text-xs text-neutral-400 font-semibold">
                      ({cat.items.length} dishes)
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingItem({ item: null, categoryId: cat.id })}
                      className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#D70F64]" />
                      <span>Add Dish</span>
                    </button>

                    {currentRestaurant.categories.length > 1 && (
                      <button
                        onClick={() => {
                          if (confirm(`Delete category "${cat.name}" and all its dishes?`)) {
                            deleteMenuCategory(currentRestaurant.id, cat.id);
                          }
                        }}
                        className="text-neutral-400 hover:text-red-500 p-1.5 rounded-lg transition-colors"
                        title="Delete category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Dishes Grid */}
                {cat.items.length === 0 ? (
                  <div className="text-center py-8 text-xs text-neutral-400 border border-dashed border-neutral-200 rounded-2xl">
                    No dishes in this category yet. Click "+ Add Dish" above.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {cat.items.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition-all ${
                          item.isAvailable
                            ? "border-neutral-200 bg-white hover:border-neutral-300"
                            : "border-neutral-200 bg-neutral-50/80 opacity-70"
                        }`}
                      >
                        {/* Thumbnail */}
                        <div className="relative w-18 h-18 rounded-xl overflow-hidden bg-neutral-100 shrink-0 border border-neutral-200">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                          {!item.isAvailable && (
                            <div className="absolute inset-0 bg-black/50 text-white text-[9px] font-black uppercase flex items-center justify-center text-center p-1 leading-tight">
                              Sold Out
                            </div>
                          )}
                        </div>

                        {/* Dish Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h5 className="font-extrabold text-xs text-neutral-900 truncate">
                              {item.name}
                            </h5>
                            {item.isPopular && (
                              <span className="bg-amber-100 text-amber-800 text-[9px] font-black px-1.5 py-0.2 rounded shrink-0">
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">
                            {item.description}
                          </p>

                          <div className="flex items-center gap-2 mt-2">
                            <span className="font-black text-xs text-neutral-900">
                              \$${item.price.toFixed(2)}
                            </span>
                            {item.options && item.options.length > 0 && (
                              <span className="text-[10px] text-neutral-400 font-semibold">
                                • {item.options.length} modifier group{item.options.length > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <button
                            onClick={() => toggleItemAvailability(currentRestaurant.id, item.id)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                              item.isAvailable
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-neutral-200 text-neutral-600"
                            }`}
                          >
                            {item.isAvailable ? "In Stock" : "Sold Out"}
                          </button>

                          <button
                            onClick={() => setEditingItem({ item, categoryId: cat.id })}
                            className="text-[#D70F64] hover:bg-[#D70F64]/10 p-1.5 rounded-lg font-bold text-xs flex items-center gap-1 transition-colors"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: End-of-Day Driver Cash Reconciliation */}
      {activeTab === "reconciliation" && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-neutral-200/80 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
              <div>
                <h3 className="font-extrabold text-base text-neutral-900">
                  Daily Driver Cash Reconciliation
                </h3>
                <p className="text-xs text-neutral-500">
                  Track cash on delivery collected by scooter couriers on behalf of {currentRestaurant.name}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-neutral-500">Total COD Collected Today:</span>
                <span className="bg-emerald-100 text-emerald-900 font-black text-sm px-3 py-1 rounded-xl">
                  $
                  {state.drivers
                    .reduce((sum, d) => sum + (d.cashWallet?.totalCollected || 0), 0)
                    .toFixed(2)}
                </span>
              </div>
            </div>

            {/* Drivers Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-400 font-extrabold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Driver</th>
                    <th className="py-2.5 px-3">Scooter</th>
                    <th className="py-2.5 px-3 text-center">Completed Trips</th>
                    <th className="py-2.5 px-3 text-right">Cash Collected (COD)</th>
                    <th className="py-2.5 px-3 text-right">Driver Payout (Fees + Tips)</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {state.drivers.map((driver) => {
                    const wallet = driver.cashWallet || {
                      totalCollected: 0,
                      feesEarned: 0,
                      tipsEarned: 0
                    };
                    const driverOrders = completedOrders.filter((o) => o.driverId === driver.id);

                    return (
                      <tr key={driver.id} className="hover:bg-neutral-50/80 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-neutral-100 text-neutral-700 flex items-center justify-center font-bold text-xs">
                              🛵
                            </div>
                            <span className="font-extrabold text-neutral-900">{driver.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-neutral-500 font-medium">
                          {driver.scooter}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-neutral-800">
                          {driver.deliveriesCompletedToday} trips
                        </td>
                        <td className="py-3 px-3 text-right font-black text-neutral-900">
                          ${wallet.totalCollected.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-emerald-700">
                          ${(wallet.feesEarned + wallet.tipsEarned).toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => handleMarkSettled(driver.name)}
                            className="bg-neutral-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 text-neutral-700 border border-neutral-200 px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all"
                          >
                            Mark Settled
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2">
              <span className="text-base">💡</span>
              <p>
                <strong>Island Cash Flow Note:</strong> In small island delivery, couriers deposit the collected customer cash back at the restaurant or central dispatch hub at the end of their shift, minus agreed petrol allowances.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: My KHQR & Instant Payouts */}
      {activeTab === "khqr" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Top Banner explaining the automated KHQR payout architecture */}
          <div className="p-5 bg-gradient-to-r from-red-600 to-rose-700 rounded-3xl text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="bg-white/20 text-white font-extrabold text-[10px] uppercase px-2.5 py-0.5 rounded-full">
                  Bakong Interbank Instant Payouts
                </span>
                <span className="text-emerald-300 font-bold text-xs flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live Gateway
                </span>
              </div>
              <h2 className="text-xl font-black tracking-tight">Restaurant Instant KHQR Settlement</h2>
              <p className="text-xs text-white/85 max-w-xl leading-relaxed">
                When customers pay via <strong>Stripe</strong> (Card / Apple Pay) or <strong>Bakong KHQR</strong>, food sales are automatically disbursed straight to your registered KHQR code with an instant transaction reference.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/20 text-center shrink-0 w-full sm:w-auto">
              <span className="text-[10px] uppercase font-bold text-white/70 block">Total Disbursed Today</span>
              <span className="text-2xl font-black text-white">
                ${myPayouts.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}
              </span>
              <span className="text-[10px] text-white/80 block mt-0.5">{myPayouts.length} successful disbursements</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left: Active KHQR Card & Upload Actions */}
            <div className="bg-white p-5 rounded-3xl border border-neutral-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-[#E1251B]" />
                  <h3 className="font-extrabold text-sm text-neutral-900">Registered Restaurant KHQR</h3>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                  Active
                </span>
              </div>

              {/* QR Image Display */}
              <div className="flex justify-center p-3 bg-neutral-50 rounded-2xl border border-dashed border-neutral-300">
                {currentRestaurant.khqrImage ? (
                  <img
                    src={currentRestaurant.khqrImage}
                    alt="Restaurant KHQR Code"
                    className="w-56 h-auto rounded-xl shadow-xs border border-neutral-200 bg-white"
                  />
                ) : (
                  <div className="w-56 h-64 flex flex-col items-center justify-center text-neutral-400 p-4 text-center">
                    <QrCode className="w-12 h-12 mb-2 text-neutral-300" />
                    <span className="text-xs font-bold">No KHQR Uploaded</span>
                    <span className="text-[10px]">Upload your Bakong/ABA QR to receive instant payouts</span>
                  </div>
                )}
              </div>

              {/* Bakong Account ID input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-700 block">
                  Bakong Account / Mobile ID
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={bakongIdInput || currentRestaurant.bakongAccountId || ""}
                    onChange={(e) => setBakongIdInput(e.target.value)}
                    placeholder="e.g. theshack@aba or 0968889999@aclb"
                    className="flex-1 bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-neutral-900 outline-none"
                  />
                  <button
                    onClick={() => {
                      updateRestaurantKHQR(currentRestaurant.id, currentRestaurant.khqrImage || "", bakongIdInput || currentRestaurant.bakongAccountId);
                      setSavedKHQRNotice(true);
                      setTimeout(() => setSavedKHQRNotice(false), 2500);
                    }}
                    className="bg-neutral-900 hover:bg-black text-white px-3 py-2 rounded-xl text-xs font-extrabold transition-all shrink-0"
                  >
                    Save
                  </button>
                </div>
                {savedKHQRNotice && (
                  <p className="text-[10px] text-emerald-600 font-bold animate-in fade-in">
                    ✓ Bakong ID updated successfully!
                  </p>
                )}
              </div>

              {/* Upload Button */}
              <button
                type="button"
                onClick={() => setShowKHQRUploadModal(true)}
                className="w-full bg-[#E1251B] hover:bg-[#b81b13] text-white py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>Upload / Change KHQR Code Photo</span>
              </button>
            </div>

            {/* Right: Live Instant Payouts Ledger */}
            <div className="lg:col-span-2 bg-white p-5 rounded-3xl border border-neutral-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-neutral-900">Real-Time KHQR Settlement Ledger</h3>
                    <p className="text-[11px] text-neutral-500">
                      Disbursements triggered automatically the moment customer completes payment
                    </p>
                  </div>
                  <span className="text-xs font-bold text-neutral-400">
                    {myPayouts.length} transactions
                  </span>
                </div>

                <div className="overflow-x-auto mt-3">
                  {myPayouts.length === 0 ? (
                    <div className="text-center py-12 text-neutral-400">
                      <QrCode className="w-10 h-10 mx-auto mb-2 text-neutral-300" />
                      <p className="text-xs font-bold text-neutral-600">No disbursements yet today</p>
                      <p className="text-[11px] text-neutral-400">
                        When customers order with Stripe or KHQR, payouts appear here in real-time.
                      </p>
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-neutral-100 text-[10px] uppercase font-bold text-neutral-400">
                          <th className="py-2.5 px-3">Order ID</th>
                          <th className="py-2.5 px-3">Trigger Event</th>
                          <th className="py-2.5 px-3">Transaction Reference</th>
                          <th className="py-2.5 px-3">Time</th>
                          <th className="py-2.5 px-3 text-right">Amount Disbursed</th>
                          <th className="py-2.5 px-3 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {myPayouts.map((tx) => (
                          <tr key={tx.id} className="hover:bg-neutral-50/80 transition-colors">
                            <td className="py-3 px-3 font-mono font-bold text-neutral-900">
                              {tx.orderId}
                            </td>
                            <td className="py-3 px-3">
                              <span className="bg-indigo-50 text-indigo-700 font-extrabold text-[10px] px-2 py-0.5 rounded-full border border-indigo-200">
                                Customer Paid
                              </span>
                            </td>
                            <td className="py-3 px-3 font-mono text-[11px] text-neutral-600">
                              {tx.txHash}
                            </td>
                            <td className="py-3 px-3 text-neutral-500 font-medium text-[11px]">
                              {tx.timestamp}
                            </td>
                            <td className="py-3 px-3 text-right font-black text-emerald-600 text-sm">
                              +${tx.amount.toFixed(2)}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center justify-center gap-1">
                                <Check className="w-3 h-3 text-emerald-700" />
                                Paid to KHQR
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200 text-neutral-600 text-[11px] flex items-center justify-between mt-4">
                <span>Direct integration via National Bank of Cambodia Bakong / KHQR payment protocol</span>
                <span className="font-bold text-neutral-800">Koh Rong Island Settlement</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Guest Reviews & Kitchen Replies */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          {/* Top Performance Banner */}
          <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-xs text-white text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Island Guest Satisfaction
                </span>
                <h3 className="text-2xl font-black tracking-tight">
                  Guest Food Reviews & Direct Replies
                </h3>
                <p className="text-white/80 text-xs max-w-xl mt-1">
                  Read authentic feedback on dish flavors, portions, and freshness from diners across Koh Rong.
                  Replying directly builds trust and repeat island orders.
                </p>
              </div>

              {/* Scorecard Blocks */}
              <div className="flex items-center gap-3">
                <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 text-center min-w-[100px]">
                  <div className="flex items-center justify-center gap-1 text-amber-200">
                    <Star className="w-5 h-5 fill-amber-300 text-amber-300" />
                    <span className="text-2xl font-black text-white">{avgFoodRating}</span>
                  </div>
                  <span className="text-[10px] text-white/80 uppercase tracking-wider font-bold block mt-0.5">
                    Food Score
                  </span>
                </div>

                <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 text-center min-w-[95px]">
                  <span className="text-2xl font-black text-white">{restaurantReviews.length}</span>
                  <span className="text-[10px] text-white/80 uppercase tracking-wider font-bold block mt-0.5">
                    Total Reviews
                  </span>
                </div>

                <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 text-center min-w-[105px]">
                  <span className="text-2xl font-black text-white">
                    {restaurantReviews.length > 0
                      ? Math.round(
                          ((restaurantReviews.length - unrepliedReviews.length) / restaurantReviews.length) * 100
                        )
                      : 100}%
                  </span>
                  <span className="text-[10px] text-white/80 uppercase tracking-wider font-bold block mt-0.5">
                    Reply Rate
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white rounded-2xl p-3 border border-neutral-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-xs font-bold text-neutral-500 flex items-center gap-1.5 pl-1 pr-2">
                <Filter className="w-3.5 h-3.5 text-neutral-400" />
                Filter:
              </span>
              <button
                onClick={() => setReviewFilter("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  reviewFilter === "all"
                    ? "bg-neutral-900 text-white"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                All ({restaurantReviews.length})
              </button>
              <button
                onClick={() => setReviewFilter("unreplied")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  reviewFilter === "unreplied"
                    ? "bg-amber-500 text-white"
                    : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200/60"
                }`}
              >
                <span>Awaiting Reply</span>
                {unrepliedReviews.length > 0 && (
                  <span className="bg-white text-amber-700 font-black px-1.5 py-0.2 rounded-full text-[10px]">
                    {unrepliedReviews.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setReviewFilter("5star")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  reviewFilter === "5star"
                    ? "bg-[#D70F64] text-white"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                5★ Praises ({fiveStarReviews.length})
              </button>
              <button
                onClick={() => setReviewFilter("attention")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  reviewFilter === "attention"
                    ? "bg-rose-600 text-white"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                Needs Attention (≤3★) ({attentionReviews.length})
              </button>
            </div>

            {/* Replied As Role Selector */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-neutral-500 font-semibold hidden sm:inline">Replying as:</span>
              <select
                value={repliedByRole}
                onChange={(e) => setRepliedByRole(e.target.value)}
                className="bg-neutral-50 border border-neutral-300 rounded-xl px-2.5 py-1 text-xs font-bold text-neutral-800 focus:outline-hidden"
              >
                <option value="Head Chef & Kitchen">👨‍🍳 Head Chef & Kitchen</option>
                <option value="Restaurant Manager">📋 Restaurant Manager</option>
                <option value="Owner & Island Host">🌴 Owner & Island Host</option>
              </select>
            </div>
          </div>

          {/* Notification Alert when replied */}
          {replySuccessOrderId && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Reply sent successfully! The customer can now see your personal response in real time.</span>
              </div>
              <button
                onClick={() => setReplySuccessOrderId(null)}
                className="text-emerald-700 hover:text-emerald-900 text-xs underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Reviews List */}
          {filteredReviews.length === 0 ? (
            <div className="bg-white rounded-3xl border border-neutral-200 p-12 text-center">
              <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-200">
                <Star className="w-8 h-8" />
              </div>
              <h4 className="font-extrabold text-base text-neutral-900">No Reviews Found</h4>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto mt-1">
                {reviewFilter === "unreplied"
                  ? "Great job! All customer reviews have been replied to."
                  : "No reviews match the selected filter. As deliveries complete, guest feedback will appear here."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((order) => {
                const ratings = order.ratings!;
                const hasReply = !!ratings.restaurantReply?.message;
                const isEditing = editingReplyOrderId === order.id;
                const draftReply =
                  replyTextMap[order.id] !== undefined
                    ? replyTextMap[order.id]
                    : ratings.restaurantReply?.message || "";

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs space-y-4 hover:border-neutral-300 transition-all"
                  >
                    {/* Header: Customer Info & Ratings */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-neutral-900 text-white flex items-center justify-center font-black text-xs">
                          {order.customerName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-neutral-900">
                              {order.customerName}
                            </span>
                            <span className="text-[11px] font-mono text-neutral-400">
                              #{order.id}
                            </span>
                          </div>
                          <span className="text-[11px] text-neutral-500">
                            Delivered {ratings.createdAt || order.createdAt} • {order.landmark}
                          </span>
                        </div>
                      </div>

                      {/* Stars */}
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl">
                          <span className="text-[11px] font-bold text-amber-800">Food:</span>
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${
                                  star <= ratings.foodStars
                                    ? "text-amber-400 fill-amber-400"
                                    : "text-neutral-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="text-[11px] font-semibold text-neutral-500 bg-neutral-50 px-2 py-1 rounded-xl border border-neutral-200">
                          🛵 Courier: {ratings.driverStars}★
                        </div>
                      </div>
                    </div>

                    {/* Ordered Items Summary */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                        Ordered:
                      </span>
                      {order.items.map((item, idx) => (
                        <span
                          key={idx}
                          className="bg-neutral-100 text-neutral-700 text-xs px-2.5 py-0.5 rounded-lg font-medium"
                        >
                          {item.quantity}x {item.menuItem.name}
                        </span>
                      ))}
                    </div>

                    {/* Customer Review Text */}
                    {ratings.review && (
                      <div className="bg-neutral-50/70 border-l-4 border-amber-400 p-3 rounded-r-xl">
                        <p className="text-xs text-neutral-800 font-medium italic">
                          "{ratings.review}"
                        </p>
                      </div>
                    )}

                    {/* Food Tags */}
                    {ratings.foodTags && ratings.foodTags.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {ratings.foodTags.map((tag, i) => (
                          <span
                            key={i}
                            className="bg-amber-100/70 text-amber-900 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-md"
                          >
                            ✨ {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Restaurant Response Area */}
                    {hasReply && !isEditing ? (
                      <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>
                              Response from {ratings.restaurantReply?.repliedBy || "Kitchen Team"}
                            </span>
                            <span className="text-[11px] font-normal text-emerald-700">
                              • {ratings.restaurantReply?.repliedAt}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              setEditingReplyOrderId(order.id);
                              setReplyTextMap((prev) => ({
                                ...prev,
                                [order.id]: ratings.restaurantReply?.message || ""
                              }));
                            }}
                            className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 hover:underline"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit Reply
                          </button>
                        </div>
                        <p className="text-xs text-neutral-800 font-medium pl-5">
                          "{ratings.restaurantReply?.message}"
                        </p>
                      </div>
                    ) : (
                      /* Reply Form */
                      <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3.5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-[#D70F64]" />
                            {isEditing ? "Edit Restaurant Reply" : "Reply to Customer Feedback"}
                          </span>
                          <span className="text-[10px] text-neutral-500 font-medium">
                            Visible to customer in order tracker
                          </span>
                        </div>

                        {/* Quick 1-click template chips */}
                        <div>
                          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                            Quick Templates:
                          </span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {[
                              "Thank you so much! Delighted you enjoyed the dish! 🙏",
                              "Thanks for the feedback! We'll make sure the kitchen dials in the seasoning next time.",
                              "Appreciate your support of our island kitchen! See you back on Koh Rong soon! 🌴",
                              "Thank you! Our fishermen and grill team work hard to serve the freshest seafood! 🐟"
                            ].map((tpl, tplIdx) => (
                              <button
                                key={tplIdx}
                                type="button"
                                onClick={() => {
                                  setReplyTextMap((prev) => ({ ...prev, [order.id]: tpl }));
                                }}
                                className="bg-white hover:bg-neutral-100 border border-neutral-200 text-neutral-700 text-[11px] px-2.5 py-1 rounded-lg transition-colors text-left"
                              >
                                {tpl}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Custom text input */}
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={draftReply}
                            onChange={(e) => {
                              const val = e.target.value;
                              setReplyTextMap((prev) => ({ ...prev, [order.id]: val }));
                            }}
                            placeholder="Write a personal, friendly note to the customer..."
                            className="w-full bg-white border border-neutral-300 rounded-xl p-2.5 text-xs text-neutral-900 focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
                          />

                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-neutral-500">
                              Sending as: <strong>{repliedByRole}</strong>
                            </span>
                            <div className="flex items-center gap-2">
                              {isEditing && (
                                <button
                                  type="button"
                                  onClick={() => setEditingReplyOrderId(null)}
                                  className="px-3 py-1.5 text-xs text-neutral-600 hover:text-neutral-800 font-bold"
                                >
                                  Cancel
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={!draftReply.trim()}
                                onClick={() => {
                                  replyToOrderReview(order.id, draftReply.trim(), repliedByRole);
                                  setReplySuccessOrderId(order.id);
                                  setEditingReplyOrderId(null);
                                  setTimeout(() => setReplySuccessOrderId(null), 4000);
                                }}
                                className="bg-[#D70F64] hover:bg-[#c20c58] disabled:opacity-40 text-white px-4 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-all active:scale-98"
                              >
                                <Send className="w-3 h-3" />
                                <span>{isEditing ? "Save Reply" : "Send Reply to Guest"}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Edit Restaurant Profile Modal */}
      {showEditProfileModal && (
        <EditRestaurantModal
          restaurant={currentRestaurant}
          onSave={(updates) => updateRestaurantProfile(currentRestaurant.id, updates)}
          onClose={() => setShowEditProfileModal(false)}
        />
      )}

      {/* Edit/Add Menu Item Modal */}
      {editingItem && (
        <EditMenuItemModal
          item={editingItem.item}
          categories={currentRestaurant.categories}
          defaultCategoryId={editingItem.categoryId}
          onSave={(itemData, catId) => {
            if (editingItem.item) {
              updateMenuItem(currentRestaurant.id, catId, editingItem.item.id, itemData);
            } else {
              addMenuItem(currentRestaurant.id, catId, itemData);
            }
          }}
          onDelete={
            editingItem.item
              ? () => deleteMenuItem(currentRestaurant.id, editingItem.categoryId, editingItem.item!.id)
              : undefined
          }
          onClose={() => setEditingItem(null)}
        />
      )}

      {/* Printable Thermal Receipt Chit Modal (58mm/80mm ESC/POS style) */}
      {printingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div
            className="bg-white max-w-sm w-full rounded-2xl p-6 shadow-2xl space-y-4 font-mono text-xs border border-neutral-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-dashed border-neutral-300 pb-3">
              <span className="font-bold text-neutral-400 uppercase text-[10px]">Thermal Chit Preview</span>
              <button
                onClick={() => setPrintingOrder(null)}
                className="text-neutral-400 hover:text-neutral-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Receipt Roll Simulation */}
            <div className="bg-neutral-50 p-4 rounded-xl border border-dashed border-neutral-300 space-y-3 leading-tight">
              <div className="text-center space-y-1">
                <h3 className="font-black text-sm uppercase tracking-wider">{printingOrder.restaurantName}</h3>
                <p className="text-[10px] text-neutral-500">Koh Rong • {printingOrder.restaurantArea}</p>
                <p className="text-[10px] text-neutral-400">================================</p>
                <div className="flex justify-between text-[11px] font-bold">
                  <span>ORDER: {printingOrder.id}</span>
                  <span>TIME: {printingOrder.createdAt}</span>
                </div>
                <p className="text-[10px] text-neutral-400">--------------------------------</p>
              </div>

              <div>
                <span className="font-bold text-neutral-500 block text-[10px]">CUSTOMER / DROP-OFF:</span>
                <p className="font-bold text-neutral-900">{printingOrder.customerName} ({printingOrder.customerPhone})</p>
                <p className="text-neutral-700 font-semibold">{printingOrder.islandArea}</p>
                <p className="text-neutral-600 italic mt-0.5">"{printingOrder.landmark}"</p>
              </div>

              <div className="border-t border-b border-dashed border-neutral-300 py-2 space-y-1.5">
                {printingOrder.items.map((it) => (
                  <div key={it.id}>
                    <div className="flex justify-between font-bold text-neutral-900">
                      <span>{it.quantity}x {it.menuItem.name}</span>
                      <span>${it.itemTotal.toFixed(2)}</span>
                    </div>
                    <p className="text-[10px] font-bold text-neutral-700 font-khmer pl-3">
                      {getKhmerDishName(it.menuItem.name, it.menuItem.nameKhmer)}
                    </p>
                    {it.selectedOptions.length > 0 && (
                      <p className="text-[10px] text-neutral-500 pl-3">
                        + {it.selectedOptions.map((o) => `${o.choiceName} (${getKhmerChoiceName(o.choiceName, o.choiceNameKhmer)})`).join(", ")}
                      </p>
                    )}
                    {it.specialInstructions && (
                      <div className="text-[10px] text-red-600 font-bold pl-3">
                        <p>** {it.specialInstructions} **</p>
                        {translateInstructionToKhmer(it.specialInstructions) && (
                          <p className="font-khmer">➔ {translateInstructionToKhmer(it.specialInstructions)}</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-right">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal:</span>
                  <span>${printingOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Delivery:</span>
                  <span>${printingOrder.deliveryFee.toFixed(2)}</span>
                </div>
                {printingOrder.courierTip && printingOrder.courierTip > 0 ? (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Tip:</span>
                    <span>+${printingOrder.courierTip.toFixed(2)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between font-black text-sm text-neutral-900 pt-1 border-t border-dashed border-neutral-300">
                  <span>TOTAL:</span>
                  <span>${printingOrder.total.toFixed(2)}</span>
                </div>
                <div className="text-[11px] font-bold text-neutral-700 pt-1 text-left">
                  PAYMENT: {printingOrder.paymentMethod === "cash" ? "💵 CASH ON DELIVERY" : "📱 BAKONG KHQR"}
                  {printingOrder.changeRequestedFor && (
                    <p className="text-red-600 font-black">
                      ** BRING CHANGE FOR ${printingOrder.changeRequestedFor.toFixed(2)} **
                    </p>
                  )}
                </div>
                <div className="text-[10px] text-neutral-400 text-center pt-2">
                  {printingOrder.ecoCutlery ? "[X] ECO CUTLERY (NO PLASTIC)" : "[ ] STANDARD PACKAGING"}
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-neutral-900 hover:bg-black text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Ticket</span>
              </button>
              <button
                onClick={() => setPrintingOrder(null)}
                className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-4 py-2.5 rounded-xl font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Order Modal */}
      {rejectingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div
            className="bg-white max-w-sm w-full rounded-2xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
              <div>
                <h4 className="font-extrabold text-sm text-neutral-900">Decline Order {rejectingOrder.id}</h4>
                <p className="text-xs text-neutral-500">Customer will be alerted with this reason</p>
              </div>
              <button onClick={() => setRejectingOrder(null)} className="text-neutral-400 hover:text-neutral-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-700 block">Select Island Reason:</label>
                {[
                  "86'd / Out of key ingredients",
                  "Kitchen overloaded / 40+ min backlog",
                  "Power outage / Generator failure",
                  "Monsoon storm / Beach trail impassable",
                  "other"
                ].map((reason) => (
                  <label
                    key={reason}
                    className="flex items-center gap-2 p-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 cursor-pointer text-xs font-medium"
                  >
                    <input
                      type="radio"
                      name="rejectReason"
                      value={reason}
                      checked={rejectReason === reason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      className="text-[#D70F64] focus:ring-[#D70F64]"
                    />
                    <span>{reason === "other" ? "Custom reason..." : reason}</span>
                  </label>
                ))}
              </div>

              {rejectReason === "other" && (
                <input
                  type="text"
                  placeholder="Explain why the kitchen cannot fulfill..."
                  value={customRejectReason}
                  onChange={(e) => setCustomRejectReason(e.target.value)}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-[#D70F64] focus:outline-hidden"
                  required
                  autoFocus
                />
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-extrabold text-xs shadow-xs transition-colors"
                >
                  Confirm Decline
                </button>
                <button
                  type="button"
                  onClick={() => setRejectingOrder(null)}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-4 py-2.5 rounded-xl font-bold text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* KHQR Upload Modal */}
      {showKHQRUploadModal && (
        <ImagePickerModal
          currentImage={currentRestaurant?.khqrImage || ""}
          title={`Upload KHQR Code for ${currentRestaurant?.name || "Restaurant"}`}
          onSelectImage={(newQrUrl) => {
            if (currentRestaurant) {
              updateRestaurantKHQR(currentRestaurant.id, newQrUrl, currentRestaurant.bakongAccountId);
              setSavedKHQRNotice(true);
              setTimeout(() => setSavedKHQRNotice(false), 2500);
            }
            setShowKHQRUploadModal(false);
          }}
          onClose={() => setShowKHQRUploadModal(false)}
        />
      )}

      {/* Plating Inspection Lightbox Modal */}
      {inspectDish && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-200"
          onClick={() => setInspectDish(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* High-res Image with Overlay Badge */}
            <div className="relative h-64 bg-neutral-900 w-full shrink-0">
              <img
                src={inspectDish.menuItem.image}
                alt={inspectDish.menuItem.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setInspectDish(null)}
                className="absolute top-3 right-3 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-xs text-white px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 font-khmer">
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                <span>Plating Reference • ប្លង់រៀបចំចាន</span>
              </div>
            </div>

            {/* Details & Specs */}
            <div className="p-6 space-y-4 overflow-y-auto">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#D70F64] block">
                  {inspectDish.item.quantity}x Ordered Item
                </span>
                <h2 className="text-xl font-extrabold text-neutral-900 leading-tight">
                  {inspectDish.menuItem.name}
                </h2>
                <p className="text-base font-bold text-emerald-800 font-khmer mt-0.5">
                  {getKhmerDishName(inspectDish.menuItem.name, inspectDish.menuItem.nameKhmer)}
                </p>
              </div>

              {/* Portion Specifications */}
              <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200 space-y-2">
                <div className="flex items-center gap-2 text-neutral-800 font-extrabold text-xs">
                  <Info className="w-4 h-4 text-[#D70F64]" />
                  <span>Kitchen Preparation & Plating Standard:</span>
                </div>
                <p className="text-xs text-neutral-700 font-medium leading-relaxed">
                  {inspectDish.menuItem.portionSpecs || "Standard kitchen portion. Garnish with fresh herbs and lime."}
                </p>
                {inspectDish.menuItem.portionSpecsKhmer && (
                  <p className="text-xs text-emerald-900 font-bold font-khmer leading-relaxed border-t border-neutral-200/60 pt-2">
                    {inspectDish.menuItem.portionSpecsKhmer}
                  </p>
                )}
              </div>

              {/* Selected Options / Modifiers for this order */}
              {inspectDish.item.selectedOptions.length > 0 && (
                <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 space-y-1.5 text-xs text-amber-900">
                  <span className="font-extrabold block">Customer Choices / ជម្រើសអតិថិជន:</span>
                  {inspectDish.item.selectedOptions.map((opt, i) => (
                    <div key={i} className="flex justify-between items-center font-bold">
                      <span>• {opt.choiceName}</span>
                      <span className="font-khmer text-emerald-800">
                        {getKhmerChoiceName(opt.choiceName, opt.choiceNameKhmer)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Special Instructions */}
              {inspectDish.item.specialInstructions && (
                <div className="bg-red-50 p-3.5 rounded-2xl border border-red-200 text-xs text-red-900 space-y-1">
                  <span className="font-black uppercase tracking-wider block text-[10px]">
                    ⚠️ Special Instructions / ចំណាំពិសេស
                  </span>
                  <p className="italic font-medium">"{inspectDish.item.specialInstructions}"</p>
                  {translateInstructionToKhmer(inspectDish.item.specialInstructions) && (
                    <p className="font-bold text-emerald-800 font-khmer">
                      ➔ {translateInstructionToKhmer(inspectDish.item.specialInstructions)}
                    </p>
                  )}
                </div>
              )}

              <button
                onClick={() => setInspectDish(null)}
                className="w-full py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-xs shadow-md transition-all font-khmer"
              >
                Close Plating Spec • បិទ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

