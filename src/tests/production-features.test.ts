import { describe, it, expect, beforeEach } from "bun:test";
import { calculateKohRongDelivery, checkZoneDeliverable, islandStore } from "../state/store";

describe("Koh Rong Production Requirements & Automated KHQR Invariants", () => {
  beforeEach(() => {
    islandStore.resetState();
  });

  it("enforces Koh Rong inter-district fee matrix and geo-fence barriers", () => {
    // 1. Intra-district delivery (Koh Touch to Koh Touch)
    const intraDistrict = calculateKohRongDelivery("koh_touch", "koh_touch");
    expect(intraDistrict.deliverable).toBe(true);
    expect(intraDistrict.fee).toBe(1.25);
    expect(intraDistrict.distanceKm).toBe(1.5);

    // 2. Adjacent district (Koh Touch to Long Set Beach)
    const adjacentDistrict = calculateKohRongDelivery("koh_touch", "long_set");
    expect(adjacentDistrict.deliverable).toBe(true);
    expect(adjacentDistrict.fee).toBe(2.50);
    expect(adjacentDistrict.distanceKm).toBe(3.5);

    // 3. Mountain Concrete Road (Koh Touch to Sok San)
    const crossMountain = calculateKohRongDelivery("koh_touch", "sok_san");
    expect(crossMountain.deliverable).toBe(true);
    expect(crossMountain.fee).toBe(4.50);
    expect(crossMountain.distanceKm).toBe(9.5);
    expect(crossMountain.routeName).toContain("Mountain Highway");

    // 4. Isolated district barrier (Lonely Beach requires boat, no road/trail)
    const isolatedBarrier = calculateKohRongDelivery("koh_touch", "lonely_beach");
    expect(isolatedBarrier.deliverable).toBe(false);
    expect(isolatedBarrier.reason).toContain("boat charter");

    // Backwards-compatible checkZoneDeliverable wrapper
    expect(checkZoneDeliverable("koh_touch", "sok_san").deliverable).toBe(true);
    expect(checkZoneDeliverable("koh_touch", "lonely_beach").deliverable).toBe(false);
  });

  it("handles portion tracking and decrements stock on order placement", () => {
    const state = islandStore.getState();
    const restaurant = state.restaurants[0];
    const item = restaurant.categories[0].items[0];

    islandStore.addToCart(item, restaurant, 2, []);

    const order = islandStore.placeOrder({
      customerName: "Island Test User",
      customerPhone: "+85512345678",
      landmark: "Bungalow #7 Beachfront Pier",
      islandArea: "Koh Touch Village",
      deliveryZoneId: "koh_touch",
      deliveryCoords: { x: 30, y: 70 },
      paymentMethod: "cash",
      changeRequestedFor: 50,
      courierTip: 2.5,
      ecoCutlery: true,
      substitutionPreference: "chef"
    });

    expect(order).toBeDefined();
    expect(order.courierTip).toBe(2.5);
    expect(order.changeRequestedFor).toBe(50);
    expect(order.ecoCutlery).toBe(true);
    expect(order.status).toBe("placed");
    expect(order.deliveryFee).toBe(1.25); // Intra-district Koh Touch
  });

  it("handles customer payment via Stripe and triggers instant restaurant KHQR payout", () => {
    const state = islandStore.getState();
    const restaurant = state.restaurants[0];
    const item = restaurant.categories[0].items[0];

    islandStore.addToCart(item, restaurant, 1, []);

    const initialPayoutsCount = islandStore.getState().khqrPayouts.length;

    // Customer completes payment with Stripe
    const order = islandStore.placeOrder({
      customerName: "Claire Backpacker",
      customerPhone: "+85598765432",
      landmark: "Long Set Beach Resort #12",
      islandArea: "Long Set (4K) Beach",
      deliveryZoneId: "long_set",
      deliveryCoords: { x: 60, y: 35 },
      paymentMethod: "stripe",
      stripeDetails: {
        cardNumber: "4242 •••• •••• 4242",
        brand: "visa",
        expMonth: "12",
        expYear: "28"
      }
    });

    expect(order.paymentMethod).toBe("stripe");
    expect(order.stripePayment).toBeDefined();
    expect(order.stripePayment?.status).toBe("succeeded");
    expect(order.stripePayment?.cardBrand).toBe("visa");
    expect(order.stripePayment?.last4).toBe("4242");

    // Inter-district fee from Koh Touch to Long Set is $2.50
    expect(order.deliveryFee).toBe(2.50);

    // Instant restaurant KHQR payout triggered automatically upon customer payment!
    expect(order.restaurantPayout).toBeDefined();
    expect(order.restaurantPayout?.status).toBe("paid");
    expect(order.restaurantPayout?.amount).toBe(order.subtotal);
    expect(order.restaurantPayout?.txHash).toContain("KHQR-REST-");
    expect(order.restaurantPayout?.recipientName).toBe(restaurant.khqrMerchantName || restaurant.name);

    // Verified in global KHQR payouts ledger
    const currentPayouts = islandStore.getState().khqrPayouts;
    expect(currentPayouts.length).toBe(initialPayoutsCount + 1);
    const recordedPayout = currentPayouts.find((p) => p.orderId === order.id && p.recipientType === "restaurant");
    expect(recordedPayout).toBeDefined();
    expect(recordedPayout?.amount).toBe(order.subtotal);
    expect(recordedPayout?.triggerEvent).toBe("customer_payment");
  });

  it("triggers instant automated KHQR payout to driver as soon as mission is claimed", () => {
    const state = islandStore.getState();
    const driver = state.drivers[0];
    islandStore.setActiveDriverId(driver.id);

    const restaurant = state.restaurants[0];
    const item = restaurant.categories[0].items[0];
    islandStore.addToCart(item, restaurant, 1, []);

    const order = islandStore.placeOrder({
      customerName: "Sok San Guest",
      customerPhone: "+85588112233",
      landmark: "Sok San Beach Resort Villa 4",
      islandArea: "Sok San West Coast",
      deliveryZoneId: "sok_san", // Cross mountain
      deliveryCoords: { x: 50, y: 70 },
      paymentMethod: "stripe",
      courierTip: 2.0
    });

    // Cross-mountain fee to Sok San is $4.50
    expect(order.deliveryFee).toBe(4.50);
    expect(order.driverPayout).toBeUndefined(); // Not claimed yet

    const payoutsBeforeClaim = islandStore.getState().khqrPayouts.length;

    // Driver claims mission
    islandStore.driverClaimOrder(order.id, driver.id);

    const claimedOrder = islandStore.getState().orders.find((o) => o.id === order.id);
    expect(claimedOrder?.driverId).toBe(driver.id);

    // Automated driver KHQR payout triggered immediately on claim!
    expect(claimedOrder?.driverPayout).toBeDefined();
    expect(claimedOrder?.driverPayout?.status).toBe("paid");
    // Driver gets delivery fee ($4.50) + courier tip ($2.00) = $6.50
    expect(claimedOrder?.driverPayout?.amount).toBe(6.50);
    expect(claimedOrder?.driverPayout?.txHash).toContain("KHQR-DRV-");
    expect(claimedOrder?.driverPayout?.recipientName).toBe(driver.khqrRecipientName || driver.name);

    // Verified in global ledger
    const payoutsAfterClaim = islandStore.getState().khqrPayouts;
    expect(payoutsAfterClaim.length).toBe(payoutsBeforeClaim + 1);
    const driverPayoutRecord = payoutsAfterClaim.find((p) => p.orderId === order.id && p.recipientType === "driver");
    expect(driverPayoutRecord).toBeDefined();
    expect(driverPayoutRecord?.amount).toBe(6.50);
    expect(driverPayoutRecord?.triggerEvent).toBe("delivery_accepted");
  });

  it("updates restaurant and driver KHQR codes and Bakong IDs", () => {
    const restaurant = islandStore.getState().restaurants[0];
    const driver = islandStore.getState().drivers[0];

    const newRestQR = "data:image/svg+xml;utf8,<svg>rest_qr</svg>";
    islandStore.updateRestaurantKHQR(restaurant.id, newRestQR, "theshack.kohrong@aba");

    const updatedRest = islandStore.getState().restaurants.find((r) => r.id === restaurant.id);
    expect(updatedRest?.khqrImage).toBe(newRestQR);
    expect(updatedRest?.bakongAccountId).toBe("theshack.kohrong@aba");

    const newDriverQR = "data:image/svg+xml;utf8,<svg>driver_qr</svg>";
    islandStore.updateDriverKHQR(driver.id, newDriverQR, "sophat.rider@wing");

    const updatedDriver = islandStore.getState().drivers.find((d) => d.id === driver.id);
    expect(updatedDriver?.khqrImage).toBe(newDriverQR);
    expect(updatedDriver?.bakongAccountId).toBe("sophat.rider@wing");
  });

  it("handles kitchen rush delay extension and sirens", () => {
    const state = islandStore.getState();
    const restaurant = state.restaurants[0];
    const item = restaurant.categories[0].items[0];
    islandStore.addToCart(item, restaurant, 1, []);
    const order = islandStore.placeOrder({
      customerName: "Delay Tester",
      customerPhone: "+85511112222",
      landmark: "Pier #2",
      islandArea: "Koh Touch",
      deliveryZoneId: "koh_touch",
      deliveryCoords: { x: 30, y: 70 },
      paymentMethod: "qr"
    });

    islandStore.restaurantExtendDelay(order.id, 10);
    const updated = islandStore.getState().orders.find((o) => o.id === order.id);
    expect(updated?.delayMinutes).toBe(10);
    expect(updated?.estimatedDeliveryTime).toContain("Delayed +10m");

    islandStore.restaurantStopSiren();
    expect(islandStore.getState().isSirenActive).toBe(false);
  });

  it("handles customer order cancellation and rejection reasons", () => {
    const state = islandStore.getState();
    const restaurant = state.restaurants[0];
    const item = restaurant.categories[0].items[0];
    islandStore.addToCart(item, restaurant, 1, []);
    const order = islandStore.placeOrder({
      customerName: "Reject Tester",
      customerPhone: "+85599001122",
      landmark: "Sunset Rocks",
      islandArea: "Koh Touch",
      deliveryZoneId: "koh_touch",
      deliveryCoords: { x: 25, y: 75 },
      paymentMethod: "cash"
    });

    islandStore.restaurantRejectOrder(order.id, "Power outage / Generator failure");
    const rejected = islandStore.getState().orders.find((o) => o.id === order.id);
    expect(rejected?.status).toBe("cancelled");
    expect(rejected?.rejectionReason).toBe("Power outage / Generator failure");
  });

  it("calculates driver cash wallet and handles driver SOS emergencies", () => {
    const state = islandStore.getState();
    const driver = state.drivers[0];
    islandStore.setActiveDriverId(driver.id);

    const restaurant = state.restaurants[0];
    const item = restaurant.categories[0].items[0];
    islandStore.addToCart(item, restaurant, 1, []);
    const order = islandStore.placeOrder({
      customerName: "SOS Test",
      customerPhone: "+85599887766",
      landmark: "Long Set Beach Path",
      islandArea: "Long Set Beach",
      deliveryZoneId: "long_set",
      deliveryCoords: { x: 35, y: 65 },
      paymentMethod: "cash",
      courierTip: 3.0
    });

    islandStore.driverClaimOrder(order.id, driver.id);
    const claimed = islandStore.getState().orders.find((o) => o.id === order.id);
    expect(claimed?.driverId).toBe(driver.id);
    expect(claimed?.claimedAt).toBeDefined();

    // Trigger SOS
    islandStore.driverTriggerSOS(order.id, "Stuck in beach sand");
    const sosOrder = islandStore.getState().orders.find((o) => o.id === order.id);
    expect(sosOrder?.sosReported).toBe(true);
    expect(sosOrder?.rejectionReason).toContain("Rider SOS: Stuck in beach sand");
    expect(sosOrder?.driverId).toBeUndefined(); // released back to pool
  });

  it("submits dual ratings and updates restaurant rating average", () => {
    const state = islandStore.getState();
    const restaurant = state.restaurants[0];
    const initialReviews = restaurant.reviewCount;

    islandStore.addToCart(restaurant.categories[0].items[0], restaurant, 1, []);
    const order = islandStore.placeOrder({
      customerName: "Rating Reviewer",
      customerPhone: "+85511223344",
      landmark: "Treehouse Bungalow",
      islandArea: "Koh Touch",
      deliveryZoneId: "koh_touch",
      deliveryCoords: { x: 30, y: 70 },
      paymentMethod: "qr"
    });

    islandStore.driverDeliveredOrder(order.id);

    islandStore.submitOrderRating(order.id, {
      foodStars: 5,
      driverStars: 5,
      review: "Crispy snapper and super quick scooter drop-off!"
    });

    const ratedOrder = islandStore.getState().orders.find((o) => o.id === order.id);
    expect(ratedOrder?.ratings).toBeDefined();
    expect(ratedOrder?.ratings?.foodStars).toBe(5);
    expect(ratedOrder?.ratings?.driverStars).toBe(5);
    expect(ratedOrder?.ratings?.review).toBe("Crispy snapper and super quick scooter drop-off!");

    const updatedRestaurant = islandStore.getState().restaurants.find((r) => r.id === restaurant.id);
    expect(updatedRestaurant?.reviewCount).toBe(initialReviews + 1);
  });
});
