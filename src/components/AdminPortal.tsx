import React from "react";
import { ShieldCheck, TrendingUp, ShoppingCart, Users, Sparkles, RefreshCw, Eye, QrCode, Check } from "lucide-react";
import { useIslandEats } from "../state/store";
import { ISLAND_AREAS } from "../data/mockData";

export const AdminPortal: React.FC = () => {
  const { state, placeOrder, setActiveOrderId, setRole } = useIslandEats();

  const totalOrders = state.orders.length;
  const totalVolume = state.orders.reduce((sum, o) => sum + o.total, 0);
  const activeOrders = state.orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled");
  const payouts = state.khqrPayouts || [];
  const totalPayouts = payouts.reduce((sum, p) => sum + p.amount, 0);

  // 1-Click Island Demo Order Generator
  const handleCreateDemoOrder = () => {
    const restaurant = state.restaurants[0];
    const item1 = restaurant.categories[0].items[0];
    const randomArea = ISLAND_AREAS[Math.floor(Math.random() * ISLAND_AREAS.length)];

    // Place a mock order directly
    const order = placeOrder({
      customerName: "Sarah (Backpacker)",
      customerPhone: "+855 97 123 4567",
      landmark: "Beach Hammock #3, Moonlight Resort (right near the water swing)",
      islandArea: randomArea.name,
      deliveryCoords: randomArea.coords,
      paymentMethod: "stripe"
    });

    setActiveOrderId(order.id);
  };

  const handleResetData = () => {
    if (confirm("Reset orders and state to default demo dataset?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="pb-28 max-w-5xl mx-auto px-4 pt-4 space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#D70F64] text-white p-1 rounded-md">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-extrabold text-neutral-900">
              Koh Rong Island Operations & Settlement Backoffice
            </h2>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Real-time operations monitor for Koh Rong island fleet & restaurant partners.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetData}
            className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-neutral-400 block">Total Orders</span>
          <span className="text-2xl font-black text-neutral-900 mt-1 block">{totalOrders}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-neutral-400 block">Active Deliveries</span>
          <span className="text-2xl font-black text-[#D70F64] mt-1 block">{activeOrders.length}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-neutral-400 block">Gross Merchandise</span>
          <span className="text-2xl font-black text-neutral-900 mt-1 block">
            ${totalVolume.toFixed(2)}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-neutral-400 block">Active Drivers</span>
          <span className="text-2xl font-black text-emerald-600 mt-1 block">{state.drivers.length}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-[#E1251B] block">Instant KHQR Paid</span>
          <span className="text-2xl font-black text-[#E1251B] mt-1 block">
            ${totalPayouts.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Live Order Ledger */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-neutral-900">Live Island Orders Feed</h3>
          <span className="text-xs font-semibold text-neutral-500">{state.orders.length} total recorded</span>
        </div>

        {state.orders.length === 0 ? (
          <div className="p-8 text-center text-neutral-400 text-xs">
            No orders placed yet. Switch to Customer view to place an order or test!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 text-neutral-500 font-bold uppercase tracking-wider border-b border-neutral-200 text-[10px]">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Restaurant</th>
                  <th className="py-3 px-4">Customer & Landmark</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Driver</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                {state.orders.map((o) => (
                  <tr key={o.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="py-3 px-4 font-black text-neutral-900">{o.id}</td>
                    <td className="py-3 px-4">{o.restaurantName}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-neutral-900">{o.customerName}</div>
                      <div className="text-[11px] text-neutral-500 truncate max-w-xs">{o.landmark}</div>
                    </td>
                    <td className="py-3 px-4 font-black text-neutral-900">${o.total.toFixed(2)}</td>
                    <td className="py-3 px-4">{o.driverName || <span className="text-neutral-400 italic">Unassigned</span>}</td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        o.status === "delivered"
                          ? "bg-emerald-100 text-emerald-800"
                          : o.status === "delivering"
                          ? "bg-blue-100 text-blue-800"
                          : o.status === "preparing"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-[#D70F64]/10 text-[#D70F64]"
                      }`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setActiveOrderId(o.id);
                          setRole("customer");
                        }}
                        className="text-[#D70F64] hover:underline font-bold text-xs"
                      >
                        View Tracker
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Global KHQR Settlements Ledger */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#E1251B]" />
            <h3 className="font-extrabold text-sm text-neutral-900">
              Island-Wide KHQR Automated Disbursements Ledger
            </h3>
          </div>
          <span className="text-xs font-semibold text-neutral-500">
            {payouts.length} transactions (${totalPayouts.toFixed(2)})
          </span>
        </div>

        {payouts.length === 0 ? (
          <div className="p-8 text-center text-neutral-400 text-xs">
            No automated KHQR payouts recorded yet. Place an order or claim a mission to test live instant payouts.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 text-neutral-500 font-bold uppercase tracking-wider border-b border-neutral-200 text-[10px]">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Recipient Entity</th>
                  <th className="py-3 px-4">Trigger Event</th>
                  <th className="py-3 px-4">Disbursement Tx</th>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                {payouts.map((tx) => (
                  <tr key={tx.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900">{tx.orderId}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-neutral-900">{tx.recipientName}</div>
                      <span className={`text-[10px] font-bold uppercase px-1.5 py-0.2 rounded-full ${
                        tx.recipientType === "restaurant" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                      }`}>
                        {tx.recipientType}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-neutral-600 text-[11px]">
                      {tx.triggerEvent === "customer_payment" ? "⚡ Customer Checkout Paid" : "🛵 Mission Claimed by Rider"}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#D70F64]">
                      {tx.txHash}
                    </td>
                    <td className="py-3 px-4 text-neutral-500 text-[11px]">
                      {isNaN(new Date(tx.timestamp).getTime())
                        ? tx.timestamp
                        : new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-emerald-600">
                      +${tx.amount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded-full">
                        <Check className="w-3 h-3" />
                        Settled
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
