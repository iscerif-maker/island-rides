import { useState, useEffect } from "react";
import {
  Restaurant,
  Order,
  CartItem,
  Driver,
  Role,
  OrderStatus,
  MenuItem,
  SelectedOption,
  CustomerProfile,
  IslandZone,
  KHQRPayoutTransaction,
  OrderPayoutDetail,
  StripePaymentDetail,
  MenuCategory
} from "../types";
import {
  INITIAL_RESTAURANTS,
  INITIAL_DRIVERS,
  INITIAL_CUSTOMER_PROFILE,
  ISLAND_ZONES,
  INITIAL_ORDERS
} from "../data/mockData";
import {
  playOrderAlertChime,
  startContinuousOrderSiren,
  stopOrderSiren,
  isOrderSirenActive
} from "../utils/audioAlert";

const BROADCAST_CHANNEL_NAME = "island_eats_sync";
const STORAGE_KEY_ORDERS = "island_eats_orders_v1";
const STORAGE_KEY_RESTAURANTS = "island_eats_restaurants_v1";
const STORAGE_KEY_DRIVERS = "island_eats_drivers_v1";
const STORAGE_KEY_CUSTOMER = "island_eats_customer_v1";
const STORAGE_KEY_PAYOUTS = "island_eats_payouts_v1";

interface State {
  role: Role;
  restaurants: Restaurant[];
  orders: Order[];
  drivers: Driver[];
  customerProfile: CustomerProfile;
  cart: CartItem[];
  activeOrderId: string | null;
  selectedRestaurantId: string | null;
  vendorRestaurantId: string;
  activeDriverId: string;
  driverDarkMode: boolean;
  isSirenActive: boolean;
  khqrPayouts: KHQRPayoutTransaction[];
}

let globalState: State = {
  role: "customer",
  restaurants: (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RESTAURANTS);
      return saved ? JSON.parse(saved) : INITIAL_RESTAURANTS;
    } catch {
      return INITIAL_RESTAURANTS;
    }
  })(),
  orders: (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ORDERS);
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  })(),
  drivers: (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DRIVERS);
      return saved ? JSON.parse(saved) : INITIAL_DRIVERS;
    } catch {
      return INITIAL_DRIVERS;
    }
  })(),
  customerProfile: (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CUSTOMER);
      return saved ? JSON.parse(saved) : INITIAL_CUSTOMER_PROFILE;
    } catch {
      return INITIAL_CUSTOMER_PROFILE;
    }
  })(),
  cart: [],
  activeOrderId: null,
  selectedRestaurantId: null,
  vendorRestaurantId: "rest-1",
  activeDriverId: "drv-1",
  driverDarkMode: false,
  isSirenActive: false,
  khqrPayouts: (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PAYOUTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  })()
};

const listeners = new Set<() => void>();
let broadcastChannel: BroadcastChannel | null = null;

if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
  broadcastChannel.onmessage = (event) => {
    if (event.data?.type === "STATE_SYNC") {
      const { orders, restaurants, drivers, khqrPayouts, incomingAlert } = event.data.payload;
      if (orders) globalState.orders = orders;
      if (restaurants) globalState.restaurants = restaurants;
      if (drivers) globalState.drivers = drivers;
      if (khqrPayouts) globalState.khqrPayouts = khqrPayouts;
      if (incomingAlert) {
        startContinuousOrderSiren();
        globalState.isSirenActive = true;
      }
      notify();
    }
  };
}

function notify(syncOverChannel: boolean = false, incomingAlert: boolean = false) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(globalState.orders));
      localStorage.setItem(STORAGE_KEY_RESTAURANTS, JSON.stringify(globalState.restaurants));
      localStorage.setItem(STORAGE_KEY_DRIVERS, JSON.stringify(globalState.drivers));
      localStorage.setItem(STORAGE_KEY_CUSTOMER, JSON.stringify(globalState.customerProfile));
      localStorage.setItem(STORAGE_KEY_PAYOUTS, JSON.stringify(globalState.khqrPayouts));
    }
  } catch (e) {
    console.warn("Storage save error", e);
  }

  globalState.isSirenActive = isOrderSirenActive();
  listeners.forEach((listener) => listener());

  if (syncOverChannel && broadcastChannel) {
    broadcastChannel.postMessage({
      type: "STATE_SYNC",
      payload: {
        orders: globalState.orders,
        restaurants: globalState.restaurants,
        drivers: globalState.drivers,
        khqrPayouts: globalState.khqrPayouts,
        incomingAlert
      }
    });
  }
}

export interface DeliveryRouteEstimate {
  deliverable: boolean;
  fee: number;
  distanceKm: number;
  estimatedMinutes: number;
  routeName: string;
  reason?: string;
}

export function calculateKohRongDelivery(
  restaurantZoneId?: string,
  deliveryZoneId?: string
): DeliveryRouteEstimate {
  if (!restaurantZoneId || !deliveryZoneId) {
    return {
      deliverable: true,
      fee: 1.25,
      distanceKm: 1.5,
      estimatedMinutes: 20,
      routeName: "Local Koh Rong Delivery"
    };
  }

  const rZone = ISLAND_ZONES.find((z) => z.id === restaurantZoneId);
  const dZone = ISLAND_ZONES.find((z) => z.id === deliveryZoneId);
  const rName = rZone?.name || restaurantZoneId;
  const dName = dZone?.name || deliveryZoneId;

  // Intra-district (Same district, e.g. Koh Touch to Koh Touch, Sok San to Sok San)
  if (restaurantZoneId === deliveryZoneId) {
    return {
      deliverable: true,
      fee: 1.25,
      distanceKm: 1.5,
      estimatedMinutes: 20,
      routeName: `${rName} (Local District)`
    };
  }

  // Check if either is lonely_beach (remote eco resort, boat only)
  if (restaurantZoneId === "lonely_beach" || deliveryZoneId === "lonely_beach") {
    return {
      deliverable: false,
      fee: 0,
      distanceKm: 18.0,
      estimatedMinutes: 0,
      routeName: `${rName} ➔ ${dName}`,
      reason: "No scooter road connects to Lonely Beach. Isolated off-grid trail requires private boat charter."
    };
  }

  // Check if zones are connected by road/trail
  if (rZone && !rZone.connectedZoneIds.includes(deliveryZoneId)) {
    return {
      deliverable: false,
      fee: 0,
      distanceKm: 0,
      estimatedMinutes: 0,
      routeName: `${rName} ➔ ${dName}`,
      reason: `No scooter road or trail connects ${rName} to ${dName}. Delivery not feasible across island terrain.`
    };
  }

  // Inter-district pricing matrix for Koh Rong
  const key = [restaurantZoneId, deliveryZoneId].sort().join("<->");
  switch (key) {
    // Koh Touch <-> Long Set Beach (4K)
    case "koh_touch<->long_set":
      return {
        deliverable: true,
        fee: 2.50,
        distanceKm: 3.5,
        estimatedMinutes: 30,
        routeName: "Koh Touch ➔ Long Set Beach (4K)"
      };

    // Long Set <-> Coconut Beach
    case "coconut_beach<->long_set":
      return {
        deliverable: true,
        fee: 3.50,
        distanceKm: 6.0,
        estimatedMinutes: 35,
        routeName: "Long Set ➔ Coconut Beach / Pagoda Beach"
      };

    // Koh Touch <-> Coconut Beach / Pagoda Beach
    case "coconut_beach<->koh_touch":
      return {
        deliverable: true,
        fee: 3.75,
        distanceKm: 7.0,
        estimatedMinutes: 40,
        routeName: "Koh Touch ➔ Coconut Beach / Pagoda Beach"
      };

    // Sok San <-> Prek Svay
    case "prek_svay<->sok_san":
      return {
        deliverable: true,
        fee: 4.00,
        distanceKm: 8.0,
        estimatedMinutes: 40,
        routeName: "Sok San ➔ Prek Svay Mangrove Village"
      };

    // Koh Touch <-> Sok San (Cross-island central concrete mountain highway)
    case "koh_touch<->sok_san":
      return {
        deliverable: true,
        fee: 4.50,
        distanceKm: 9.5,
        estimatedMinutes: 45,
        routeName: "Koh Touch ➔ Sok San (Mountain Highway)"
      };

    // Long Set <-> Sok San (Via central highway)
    case "long_set<->sok_san":
      return {
        deliverable: true,
        fee: 5.00,
        distanceKm: 11.5,
        estimatedMinutes: 50,
        routeName: "Long Set ➔ Sok San Beach (Cross-Island)"
      };

    // Koh Touch <-> Prek Svay (North-South island traverse)
    case "koh_touch<->prek_svay":
      return {
        deliverable: true,
        fee: 5.00,
        distanceKm: 12.0,
        estimatedMinutes: 50,
        routeName: "Koh Touch ➔ Prek Svay Village (North-South)"
      };

    // Coconut Beach <-> Prek Svay
    case "coconut_beach<->prek_svay":
      return {
        deliverable: true,
        fee: 4.50,
        distanceKm: 9.0,
        estimatedMinutes: 45,
        routeName: "Coconut Beach ➔ Prek Svay Village"
      };

    default:
      return {
        deliverable: true,
        fee: 3.50,
        distanceKm: 6.5,
        estimatedMinutes: 35,
        routeName: `${rName} ➔ ${dName} Island Road`
      };
  }
}

export function checkZoneDeliverable(
  restaurantZoneId?: string,
  deliveryZoneId?: string
): { deliverable: boolean; reason?: string } {
  const est = calculateKohRongDelivery(restaurantZoneId, deliveryZoneId);
  return { deliverable: est.deliverable, reason: est.reason };
}

// Pure Store Actions (Callable in React components, WebSockets, or headless CLI tests)
const setRole = (role: Role) => {
  globalState.role = role;
  notify();
};

  const setSelectedRestaurant = (restaurantId: string | null) => {
    globalState.selectedRestaurantId = restaurantId;
    notify();
  };

  const setVendorRestaurantId = (restaurantId: string) => {
    globalState.vendorRestaurantId = restaurantId;
    notify();
  };

  const setActiveDriverId = (driverId: string) => {
    globalState.activeDriverId = driverId;
    notify();
  };

  const setActiveOrderId = (orderId: string | null) => {
    globalState.activeOrderId = orderId;
    notify();
  };

  const toggleDriverDarkMode = () => {
    globalState.driverDarkMode = !globalState.driverDarkMode;
    notify();
  };

  // Customer Profile Actions
  const updateCustomerProfile = (updates: Partial<CustomerProfile>) => {
    globalState.customerProfile = { ...globalState.customerProfile, ...updates };
    notify();
  };

  const addSavedLocation = (location: {
    label: string;
    islandArea: string;
    landmark: string;
    coords: { x: number; y: number };
  }) => {
    const newLoc = {
      ...location,
      id: "loc-" + Date.now().toString(36)
    };
    globalState.customerProfile.savedLocations = [
      ...globalState.customerProfile.savedLocations,
      newLoc
    ];
    notify();
  };

  const deleteSavedLocation = (id: string) => {
    globalState.customerProfile.savedLocations =
      globalState.customerProfile.savedLocations.filter((l) => l.id !== id);
    notify();
  };

  // Cart operations
  const addToCart = (
    menuItem: MenuItem,
    restaurant: Restaurant,
    quantity: number,
    selectedOptions: SelectedOption[],
    specialInstructions?: string
  ) => {
    if (globalState.cart.length > 0 && globalState.cart[0].restaurantId !== restaurant.id) {
      if (
        !confirm(
          "Starting a new order will clear your current basket from " +
            globalState.cart[0].restaurantName +
            ". Continue?"
        )
      ) {
        return;
      }
      globalState.cart = [];
    }

    const extra = selectedOptions.reduce((acc, opt) => acc + opt.extraPrice, 0);
    const itemTotal = (menuItem.price + extra) * quantity;
    const cartId = `${menuItem.id}_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;

    const newItem: CartItem = {
      id: cartId,
      menuItem,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      quantity,
      selectedOptions,
      specialInstructions,
      itemTotal
    };

    globalState.cart = [...globalState.cart, newItem];
    notify();
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    globalState.cart = globalState.cart
      .map((item) => {
        if (item.id === cartItemId) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          const unitPrice = item.itemTotal / item.quantity;
          return {
            ...item,
            quantity: newQty,
            itemTotal: unitPrice * newQty
          };
        }
        return item;
      })
      .filter((item): item is CartItem => item !== null);
    notify();
  };

  const clearCart = () => {
    globalState.cart = [];
    notify();
  };

  // Order Placement
  const placeOrder = (details: {
    customerName: string;
    customerPhone: string;
    landmark: string;
    islandArea: string;
    deliveryZoneId?: string;
    deliveryCoords: { x: number; y: number };
    paymentMethod: "stripe" | "cash" | "qr";
    stripePayment?: StripePaymentDetail;
    stripeDetails?: {
      cardNumber?: string;
      brand?: string;
      expMonth?: string;
      expYear?: string;
    };
    changeRequestedFor?: number;
    courierTip?: number;
    ecoCutlery?: boolean;
    substitutionPreference?: "call" | "chef" | "refund";
    porchPhotoUrl?: string;
  }): Order => {
    if (globalState.cart.length === 0) throw new Error("Cart is empty");

    const restaurant = globalState.restaurants.find(
      (r) => r.id === globalState.cart[0].restaurantId
    );
    if (!restaurant) throw new Error("Restaurant not found");

    // Koh Rong Inter-district route & fee calculation
    const routeEstimate = calculateKohRongDelivery(restaurant.zoneId, details.deliveryZoneId);
    if (!routeEstimate.deliverable) {
      throw new Error(routeEstimate.reason || "Delivery not accessible between these island districts.");
    }

    const subtotal = globalState.cart.reduce((sum, item) => sum + item.itemTotal, 0);
    const deliveryFee = routeEstimate.fee;
    const serviceFee = 0.25;
    const courierTip = details.courierTip || 0;
    const total = subtotal + deliveryFee + serviceFee + courierTip;

    const orderNumber = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ORD-${orderNumber}`;

    // Decrement item portion limits if configured
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurant.id) {
        return {
          ...r,
          categories: r.categories.map((c) => ({
            ...c,
            items: c.items.map((it) => {
              const inCart = globalState.cart.find((ci) => ci.menuItem.id === it.id);
              if (inCart && it.portionsRemaining !== undefined) {
                const rem = Math.max(0, it.portionsRemaining - inCart.quantity);
                return {
                  ...it,
                  portionsRemaining: rem,
                  isAvailable: rem > 0
                };
              }
              return it;
            })
          }))
        };
      }
      return r;
    });

    const nowIso = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // Automated Instant KHQR Payout to Restaurant: "we pay them as soon as the customer pays for restaurant"
    const restTxHash = `KHQR-REST-${orderId}-${Math.floor(10000 + Math.random() * 90000)}`;
    const restaurantPayout: OrderPayoutDetail = {
      status: "paid",
      amount: subtotal,
      txHash: restTxHash,
      paidAt: nowIso,
      recipientName: restaurant.khqrMerchantName || restaurant.name,
      khqrImage: restaurant.khqrImage,
      bakongAccountId: restaurant.bakongAccountId
    };

    const restPayoutTx: KHQRPayoutTransaction = {
      id: `tx-rest-${orderId}-${Date.now().toString(36)}`,
      orderId,
      recipientType: "restaurant",
      recipientId: restaurant.id,
      recipientName: restaurant.khqrMerchantName || restaurant.name,
      amount: subtotal,
      khqrImage: restaurant.khqrImage,
      bakongAccountId: restaurant.bakongAccountId,
      txHash: restTxHash,
      status: "paid",
      triggerEvent: "customer_payment",
      timestamp: new Date().toISOString()
    };

    globalState.khqrPayouts = [restPayoutTx, ...globalState.khqrPayouts];

    const baseEtaMin = routeEstimate.estimatedMinutes + (restaurant.isBusyMode ? 15 : 0);
    const etaString = `~${baseEtaMin}-${baseEtaMin + 10} mins (${routeEstimate.distanceKm}km)`;

    const stripePayment: StripePaymentDetail | undefined =
      details.stripePayment ||
      (details.paymentMethod === "stripe"
        ? {
            paymentIntentId: `pi_${orderId.toLowerCase()}_${Date.now().toString(36)}`,
            status: "succeeded",
            cardBrand: details.stripeDetails?.brand || "visa",
            last4: details.stripeDetails?.cardNumber
              ? details.stripeDetails.cardNumber.replace(/[^0-9]/g, "").slice(-4) || "4242"
              : "4242",
            paidAt: nowIso
          }
        : undefined);

    const newOrder: Order = {
      id: orderId,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantArea: restaurant.islandArea,
      restaurantZoneId: restaurant.zoneId,
      restaurantCoords: restaurant.mapCoords,
      items: [...globalState.cart],
      subtotal,
      deliveryFee,
      serviceFee,
      courierTip,
      total,
      status: "placed",
      customerName: details.customerName,
      customerPhone: details.customerPhone,
      landmark: details.landmark,
      islandArea: details.islandArea,
      deliveryZoneId: details.deliveryZoneId,
      deliveryCoords: details.deliveryCoords,
      paymentMethod: details.paymentMethod,
      stripePayment,
      changeRequestedFor: details.changeRequestedFor,
      ecoCutlery: details.ecoCutlery !== false,
      substitutionPreference: details.substitutionPreference || "call",
      porchPhotoUrl: details.porchPhotoUrl,
      restaurantPayout,
      routeDistanceKm: routeEstimate.distanceKm,
      interDistrictRoute: routeEstimate.routeName,
      createdAt: nowIso,
      estimatedDeliveryTime: etaString
    };

    globalState.orders = [newOrder, ...globalState.orders];
    globalState.activeOrderId = orderId;
    globalState.cart = [];

    // Trigger looping alarm for kitchen tablet!
    startContinuousOrderSiren();
    globalState.isSirenActive = true;
    notify(true, true);

    return newOrder;
  };

  // Kitchen Actions
  const restaurantAcceptOrder = (orderId: string, prepTimeMinutes: number = 20) => {
    stopOrderSiren();
    globalState.isSirenActive = false;

    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          status: "preparing" as OrderStatus,
          prepTimeMinutes,
          estimatedDeliveryTime: `Ready in ~${prepTimeMinutes}m`
        };
      }
      return o;
    });
    notify(true);
  };

  const restaurantStopSiren = () => {
    stopOrderSiren();
    globalState.isSirenActive = false;
    notify();
  };

  const restaurantExtendDelay = (orderId: string, addedMinutes: number = 10) => {
    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        const currentDelay = o.delayMinutes || 0;
        const newDelay = currentDelay + addedMinutes;
        return {
          ...o,
          delayMinutes: newDelay,
          estimatedDeliveryTime: `Delayed +${newDelay}m (Busy stove)`
        };
      }
      return o;
    });
    notify(true);
  };

  const restaurantRejectOrder = (orderId: string, reason: string) => {
    stopOrderSiren();
    globalState.isSirenActive = false;

    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          status: "cancelled" as OrderStatus,
          rejectionReason: reason,
          estimatedDeliveryTime: "Declined by kitchen"
        };
      }
      return o;
    });
    notify(true);
  };

  const restaurantReadyForPickup = (orderId: string) => {
    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          status: "ready_for_pickup" as OrderStatus,
          estimatedDeliveryTime: "Driver picking up"
        };
      }
      return o;
    });
    notify(true);
  };

  const toggleRestaurantBusyMode = (restaurantId: string) => {
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return { ...r, isBusyMode: !r.isBusyMode };
      }
      return r;
    });
    notify(true);
  };

  const toggleItemAvailability = (restaurantId: string, itemId: string) => {
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return {
          ...r,
          categories: r.categories.map((c) => ({
            ...c,
            items: c.items.map((it) => (it.id === itemId ? { ...it, isAvailable: !it.isAvailable } : it))
          }))
        };
      }
      return r;
    });
    notify(true);
  };

  const toggleRestaurantOpen = (restaurantId: string) => {
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return { ...r, isOpen: !r.isOpen };
      }
      return r;
    });
    notify(true);
  };

  const updateRestaurantProfile = (restaurantId: string, updates: Partial<Restaurant>) => {
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return { ...r, ...updates };
      }
      return r;
    });
    notify(true);
  };

  const addMenuCategory = (restaurantId: string, name: string) => {
    const categoryId = `cat-${restaurantId}-${Date.now().toString(36)}`;
    const newCategory: MenuCategory = {
      id: categoryId,
      name,
      items: []
    };
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return {
          ...r,
          categories: [...r.categories, newCategory]
        };
      }
      return r;
    });
    notify(true);
    return newCategory;
  };

  const updateMenuCategory = (restaurantId: string, categoryId: string, name: string) => {
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return {
          ...r,
          categories: r.categories.map((c) => (c.id === categoryId ? { ...c, name } : c))
        };
      }
      return r;
    });
    notify(true);
  };

  const deleteMenuCategory = (restaurantId: string, categoryId: string) => {
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return {
          ...r,
          categories: r.categories.filter((c) => c.id !== categoryId)
        };
      }
      return r;
    });
    notify(true);
  };

  const addMenuItem = (
    restaurantId: string,
    categoryId: string,
    itemData: Omit<MenuItem, "id" | "restaurantId">
  ) => {
    const itemId = `dish-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`;
    const newItem: MenuItem = {
      ...itemData,
      id: itemId,
      restaurantId,
      portionsRemaining: itemData.portionLimit
    };

    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return {
          ...r,
          categories: r.categories.map((c) => {
            if (c.id === categoryId) {
              return {
                ...c,
                items: [...c.items, newItem]
              };
            }
            return c;
          })
        };
      }
      return r;
    });
    notify(true);
    return newItem;
  };

  const updateMenuItem = (
    restaurantId: string,
    categoryId: string,
    itemId: string,
    updates: Partial<MenuItem>
  ) => {
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return {
          ...r,
          categories: r.categories.map((c) => {
            if (c.id === categoryId) {
              return {
                ...c,
                items: c.items.map((item) => (item.id === itemId ? { ...item, ...updates } : item))
              };
            }
            return c;
          })
        };
      }
      return r;
    });
    notify(true);
  };

  const deleteMenuItem = (restaurantId: string, categoryId: string, itemId: string) => {
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return {
          ...r,
          categories: r.categories.map((c) => {
            if (c.id === categoryId) {
              return {
                ...c,
                items: c.items.filter((item) => item.id !== itemId)
              };
            }
            return c;
          })
        };
      }
      return r;
    });
    notify(true);
  };

  // Driver Actions
  const driverClaimOrder = (orderId: string, driverId: string) => {
    const driver = globalState.drivers.find((d) => d.id === driverId) || globalState.drivers[0];
    const nowIso = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        // Automated Instant KHQR Payout to Driver upon accepting delivery mission:
        const driverPayoutAmount = o.deliveryFee + (o.courierTip || 0);
        const drvTxHash = `KHQR-DRV-${orderId}-${Math.floor(10000 + Math.random() * 90000)}`;
        const driverPayout: OrderPayoutDetail = {
          status: "paid",
          amount: driverPayoutAmount,
          txHash: drvTxHash,
          paidAt: nowIso,
          recipientName: driver.khqrRecipientName || driver.name,
          khqrImage: driver.khqrImage,
          bakongAccountId: driver.bakongAccountId
        };

        const drvPayoutTx: KHQRPayoutTransaction = {
          id: `tx-drv-${orderId}-${Date.now().toString(36)}`,
          orderId,
          recipientType: "driver",
          recipientId: driver.id,
          recipientName: driver.khqrRecipientName || driver.name,
          amount: driverPayoutAmount,
          khqrImage: driver.khqrImage,
          bakongAccountId: driver.bakongAccountId,
          txHash: drvTxHash,
          status: "paid",
          triggerEvent: "delivery_accepted",
          timestamp: new Date().toISOString()
        };

        globalState.khqrPayouts = [drvPayoutTx, ...globalState.khqrPayouts];

        return {
          ...o,
          driverId: driver.id,
          driverName: driver.name,
          driverPhone: driver.phone,
          driverScooter: driver.scooter,
          driverLocation: driver.currentLocation,
          claimedAt: Date.now(),
          driverPayout,
          status: o.status === "ready_for_pickup" ? "delivering" : o.status
        };
      }
      return o;
    });
    notify(true);
  };

  const updateRestaurantKHQR = (restaurantId: string, khqrImage: string, bakongAccountId?: string) => {
    globalState.restaurants = globalState.restaurants.map((r) => {
      if (r.id === restaurantId) {
        return {
          ...r,
          khqrImage,
          bakongAccountId: bakongAccountId ?? r.bakongAccountId
        };
      }
      return r;
    });
    notify(true);
  };

  const updateDriverKHQR = (driverId: string, khqrImage: string, bakongAccountId?: string) => {
    globalState.drivers = globalState.drivers.map((d) => {
      if (d.id === driverId) {
        return {
          ...d,
          khqrImage,
          bakongAccountId: bakongAccountId ?? d.bakongAccountId
        };
      }
      return d;
    });
    notify(true);
  };

  const driverReleaseOrder = (orderId: string) => {
    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          driverId: undefined,
          driverName: undefined,
          driverPhone: undefined,
          driverScooter: undefined,
          claimedAt: undefined
        };
      }
      return o;
    });
    notify(true);
  };

  const driverTriggerSOS = (orderId: string, reason: string) => {
    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          sosReported: true,
          rejectionReason: `Rider SOS: ${reason}`,
          driverId: undefined,
          driverName: undefined,
          driverPhone: undefined,
          driverScooter: undefined
        };
      }
      return o;
    });
    notify(true);
  };

  const driverPickedUpOrder = (orderId: string) => {
    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          status: "delivering" as OrderStatus,
          driverLocation: o.restaurantCoords,
          estimatedDeliveryTime: "Scooter en route (~8 mins)"
        };
      }
      return o;
    });
    notify(true);
  };

  const driverDeliveredOrder = (orderId: string, proofOfDeliveryPhotoUrl?: string) => {
    let orderFee = 1.5;
    let orderTip = 0;
    let cashCollected = 0;

    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        orderFee = o.deliveryFee;
        orderTip = o.courierTip || 0;
        cashCollected = o.paymentMethod === "cash" ? o.total : 0;
        return {
          ...o,
          status: "delivered" as OrderStatus,
          proofOfDeliveryPhotoUrl,
          driverLocation: o.deliveryCoords,
          estimatedDeliveryTime: "Delivered"
        };
      }
      return o;
    });

    // Update driver wallet & stats
    globalState.drivers = globalState.drivers.map((d) => {
      if (d.id === globalState.activeDriverId) {
        const wallet = d.cashWallet || { totalCollected: 0, feesEarned: 0, tipsEarned: 0 };
        return {
          ...d,
          deliveriesCompletedToday: d.deliveriesCompletedToday + 1,
          todayEarnings: d.todayEarnings + orderFee + orderTip,
          cashWallet: {
            totalCollected: wallet.totalCollected + cashCollected,
            feesEarned: wallet.feesEarned + orderFee,
            tipsEarned: wallet.tipsEarned + orderTip
          }
        };
      }
      return d;
    });

    notify(true);
  };

  // Rating & Review Action
  const submitOrderRating = (
    orderId: string,
    ratingData: { foodStars: number; driverStars: number; review?: string; foodTags?: string[] }
  ) => {
    let targetRestaurantId = "";
    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId) {
        targetRestaurantId = o.restaurantId;
        return {
          ...o,
          ratings: {
            ...ratingData,
            createdAt: new Date().toLocaleDateString()
          }
        };
      }
      return o;
    });

    // Recalculate restaurant score
    if (targetRestaurantId) {
      globalState.restaurants = globalState.restaurants.map((r) => {
        if (r.id === targetRestaurantId) {
          const newCount = r.reviewCount + 1;
          const newAvg = parseFloat(((r.rating * r.reviewCount + ratingData.foodStars) / newCount).toFixed(1));
          return {
            ...r,
            rating: newAvg,
            reviewCount: newCount
          };
        }
        return r;
      });
    }

    notify(true);
  };

  const replyToOrderReview = (
    orderId: string,
    replyMessage: string,
    repliedBy: string = "Head Chef & Manager"
  ) => {
    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId && o.ratings) {
        return {
          ...o,
          ratings: {
            ...o.ratings,
            restaurantReply: {
              message: replyMessage,
              repliedAt: "Just now",
              repliedBy
            }
          }
        };
      }
      return o;
    });

    notify(true);
  };

  const cancelOrder = (orderId: string) => {
    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId && o.status === "placed") {
        return {
          ...o,
          status: "cancelled" as OrderStatus,
          rejectionReason: "Cancelled by customer"
        };
      }
      return o;
    });
    stopOrderSiren();
    notify(true);
  };

  const advanceDriverPosition = (orderId: string, progressFraction: number) => {
    globalState.orders = globalState.orders.map((o) => {
      if (o.id === orderId && o.status === "delivering") {
        const start = o.restaurantCoords;
        const end = o.deliveryCoords;
        const currentX = Math.round(start.x + (end.x - start.x) * progressFraction);
        const currentY = Math.round(start.y + (end.y - start.y) * progressFraction);
        return {
          ...o,
          driverLocation: { x: currentX, y: currentY }
        };
      }
      return o;
    });
    notify();
  };

export const islandStore = {
  getState: () => globalState,
  resetState: () => {
    globalState.orders = JSON.parse(JSON.stringify(INITIAL_ORDERS));
    globalState.cart = [];
    globalState.activeOrderId = null;
    globalState.khqrPayouts = [];
    notify();
  },
  setRole,
  setSelectedRestaurant,
  setVendorRestaurantId,
  setActiveDriverId,
  setActiveOrderId,
  toggleDriverDarkMode,
  updateCustomerProfile,
  addSavedLocation,
  deleteSavedLocation,
  addToCart,
  updateCartQuantity,
  clearCart,
  placeOrder,
  cancelOrder,
  restaurantAcceptOrder,
  restaurantStopSiren,
  restaurantExtendDelay,
  restaurantRejectOrder,
  restaurantReadyForPickup,
  toggleRestaurantBusyMode,
  toggleItemAvailability,
  toggleRestaurantOpen,
  updateRestaurantProfile,
  updateRestaurantKHQR,
  updateDriverKHQR,
  addMenuCategory,
  updateMenuCategory,
  deleteMenuCategory,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  driverClaimOrder,
  driverReleaseOrder,
  driverTriggerSOS,
  driverPickedUpOrder,
  driverDeliveredOrder,
  submitOrderRating,
  replyToOrderReview,
  advanceDriverPosition,
  calculateKohRongDelivery
};

export function useIslandEats() {
  const [state, setState] = useState<State>(globalState);

  useEffect(() => {
    const handleUpdate = () => setState({ ...globalState });
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  return {
    state,
    ...islandStore
  };
}
