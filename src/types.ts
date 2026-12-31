export type Role = "customer" | "restaurant" | "driver" | "admin";
export type KDSLanguageMode = "dual" | "khmer" | "english";

export interface MenuItemChoice {
  id: string;
  name: string;
  nameKhmer?: string;
  extraPrice: number;
}

export interface MenuItemOptionGroup {
  id: string;
  title: string;
  titleKhmer?: string;
  required: boolean;
  choices: MenuItemChoice[];
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  nameKhmer?: string;
  description: string;
  descriptionKhmer?: string;
  price: number;
  image: string;
  isAvailable: boolean;
  isPopular?: boolean;
  options?: MenuItemOptionGroup[];
  portionLimit?: number;
  portionsRemaining?: number;
  dietaryTags?: string[];
  portionSpecs?: string;
  portionSpecsKhmer?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  items: MenuItem[];
}

export interface IslandZone {
  id: string;
  name: string;
  description?: string;
  connectedZoneIds: string[]; // which districts are reachable by scooter
}

export interface KHQRPayoutTransaction {
  id: string;
  orderId: string;
  recipientType: "restaurant" | "driver";
  recipientId: string;
  recipientName: string;
  amount: number;
  khqrImage?: string;
  bakongAccountId?: string;
  txHash: string;
  status: "paid" | "pending";
  triggerEvent: "customer_payment" | "delivery_accepted";
  timestamp: string;
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  cuisine: string[];
  rating: number;
  reviewCount: number;
  deliveryTimeMin: number;
  deliveryTimeMax: number;
  deliveryFee: number;
  heroImage: string;
  logoImage: string;
  islandArea: string;
  zoneId: string;
  mapCoords: { x: number; y: number }; // Percentage 0-100 on island canvas
  isOpen: boolean;
  isBusyMode?: boolean;
  khqrImage?: string;
  bakongAccountId?: string;
  khqrMerchantName?: string;
  openingHours?: {
    openTime: string;
    closeTime: string;
    daysOpen: string;
  };
  categories: MenuCategory[];
}

export interface SelectedOption {
  groupTitle: string;
  groupTitleKhmer?: string;
  choiceName: string;
  choiceNameKhmer?: string;
  extraPrice: number;
}

export interface CartItem {
  id: string; // unique item uuid
  menuItem: MenuItem;
  restaurantId: string;
  restaurantName: string;
  quantity: number;
  selectedOptions: SelectedOption[];
  specialInstructions?: string;
  itemTotal: number;
}

export type OrderStatus =
  | "placed"
  | "preparing"
  | "ready_for_pickup"
  | "delivering"
  | "delivered"
  | "cancelled";

export interface Driver {
  id: string;
  name: string;
  phone: string;
  scooter: string; // e.g. "Honda Wave 110 - Red"
  avatar: string;
  isOnline: boolean;
  currentLocation: { x: number; y: number };
  deliveriesCompletedToday: number;
  todayEarnings: number;
  khqrImage?: string;
  bakongAccountId?: string;
  khqrRecipientName?: string;
  cashWallet: {
    totalCollected: number;
    feesEarned: number;
    tipsEarned: number;
  };
  activeBatchOrderIds?: string[];
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  isVerified: boolean;
  language: "en" | "km";
  savedLocations: {
    id: string;
    label: string;
    islandArea: string;
    zoneId?: string;
    landmark: string;
    coords: { x: number; y: number };
  }[];
}

export interface OrderPayoutDetail {
  status: "pending" | "paid";
  amount: number;
  txHash: string;
  paidAt: string;
  recipientName?: string;
  khqrImage?: string;
  bakongAccountId?: string;
}

export interface StripePaymentDetail {
  paymentIntentId: string;
  status: "succeeded" | "processing";
  cardBrand: string;
  last4: string;
  receiptUrl?: string;
  paidAt: string;
}

export interface Order {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantArea: string;
  restaurantZoneId?: string;
  restaurantCoords: { x: number; y: number };
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  courierTip: number;
  total: number;
  status: OrderStatus;
  prepTimeMinutes?: number;
  delayMinutes?: number;
  rejectionReason?: string;
  customerName: string;
  customerPhone: string;
  landmark: string;
  islandArea: string;
  deliveryZoneId?: string;
  deliveryCoords: { x: number; y: number };
  porchPhotoUrl?: string;
  proofOfDeliveryPhotoUrl?: string;
  paymentMethod: "stripe" | "cash" | "qr";
  stripePayment?: StripePaymentDetail;
  changeRequestedFor?: number;
  ecoCutlery: boolean;
  substitutionPreference: "call" | "chef" | "refund";
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverScooter?: string;
  driverLocation?: { x: number; y: number };
  claimedAt?: number;
  sosReported?: boolean;
  restaurantPayout?: OrderPayoutDetail;
  driverPayout?: OrderPayoutDetail;
  routeDistanceKm?: number;
  interDistrictRoute?: string;
  ratings?: {
    foodStars: number;
    driverStars: number;
    review?: string;
    foodTags?: string[];
    createdAt: string;
    restaurantReply?: {
      message: string;
      repliedAt: string;
      repliedBy: string;
    };
  };
  createdAt: string;
  estimatedDeliveryTime?: string;
}
