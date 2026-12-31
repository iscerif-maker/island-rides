import React from "react";
import { useIslandEats } from "./state/store";
import { Header } from "./components/Header";
import { CustomerView } from "./components/CustomerView";
import { RestaurantDetailView } from "./components/RestaurantDetailView";
import { CartDrawer } from "./components/CartDrawer";
import { OrderTrackerModal } from "./components/OrderTrackerModal";
import { VendorPortal } from "./components/VendorPortal";
import { DriverPortal } from "./components/DriverPortal";
import { AdminPortal } from "./components/AdminPortal";

export const App: React.FC = () => {
  const { state } = useIslandEats();
  const isDriverDark = state.role === "driver" && state.driverDarkMode;

  return (
    <div className={`min-h-screen flex flex-col antialiased transition-colors duration-200 ${
      isDriverDark ? "bg-neutral-950 text-neutral-100" : "bg-[#F7F7F7] text-neutral-900"
    }`}>
      {/* Universal Top Header with Brand & Role Tabs */}
      <Header />

      {/* Main Content Area switched by Role */}
      <div className="flex-1">
        {state.role === "customer" && (
          <>
            {state.selectedRestaurantId ? (
              <RestaurantDetailView />
            ) : (
              <CustomerView />
            )}
            <CartDrawer />
            {state.activeOrderId && <OrderTrackerModal />}
          </>
        )}

        {state.role === "restaurant" && <VendorPortal />}

        {state.role === "driver" && <DriverPortal />}

        {state.role === "admin" && <AdminPortal />}
      </div>
    </div>
  );
};
export default App;
