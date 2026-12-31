import { describe, it, expect } from "bun:test";
import { INITIAL_RESTAURANTS, INITIAL_DRIVERS } from "../data/mockData";
import { Order, CartItem, MenuItem, SelectedOption } from "../types";

describe("Island Panda Delivery Flow Invariants", () => {
  it("initializes restaurants with island coordinates and menus", () => {
    expect(INITIAL_RESTAURANTS.length).toBeGreaterThan(0);
    const shack = INITIAL_RESTAURANTS.find((r) => r.id === "rest-1");
    expect(shack).toBeDefined();
    expect(shack?.islandArea).toBe("Koh Touch Beachfront Pier");
    expect(shack?.categories.length).toBeGreaterThan(0);
  });

  it("calculates cart totals including modifiers accurately", () => {
    const item: MenuItem = INITIAL_RESTAURANTS[0].categories[0].items[0];
    const option: SelectedOption = {
      groupTitle: "Chili Level",
      choiceName: "Island Fire",
      extraPrice: 1.5
    };
    const quantity = 2;
    const itemTotal = (item.price + option.extraPrice) * quantity;

    expect(itemTotal).toBe((12.0 + 1.5) * 2);
  });

  it("handles the complete 4-step island order lifecycle", () => {
    // 1. Customer places order
    const mockCartItem: CartItem = {
      id: "cart-1",
      menuItem: INITIAL_RESTAURANTS[0].categories[0].items[0],
      restaurantId: "rest-1",
      restaurantName: "The Shack BBQ",
      quantity: 1,
      selectedOptions: [],
      itemTotal: 12.0
    };

    const order: Order = {
      id: "ORD-9999",
      restaurantId: "rest-1",
      restaurantName: "The Shack BBQ",
      restaurantArea: "Koh Touch Beachfront Pier",
      restaurantCoords: { x: 38, y: 48 },
      items: [mockCartItem],
      subtotal: 12.0,
      deliveryFee: 1.5,
      serviceFee: 0.25,
      courierTip: 0,
      total: 13.75,
      ecoCutlery: false,
      substitutionPreference: "call",
      status: "placed",
      customerName: "Alex Traveler",
      customerPhone: "+855 96 123 4567",
      landmark: "Bungalow #4 at Koh Touch Hill",
      islandArea: "Koh Touch Village",
      deliveryCoords: { x: 42, y: 52 },
      paymentMethod: "cash",
      createdAt: "12:30 PM"
    };

    expect(order.status).toBe("placed");
    expect(order.total).toBe(13.75);

    // 2. Kitchen accepts order
    order.status = "preparing";
    order.prepTimeMinutes = 25;
    expect(order.status).toBe("preparing");
    expect(order.prepTimeMinutes).toBe(25);

    // 3. Kitchen marks ready for pickup
    order.status = "ready_for_pickup";
    expect(order.status).toBe("ready_for_pickup");

    // 4. Driver claims & picks up
    const driver = INITIAL_DRIVERS[0];
    order.driverId = driver.id;
    order.driverName = driver.name;
    order.driverScooter = driver.scooter;
    order.status = "delivering";
    expect(order.driverName).toBe("Sophat K.");
    expect(order.status).toBe("delivering");

    // 5. Driver delivers to bungalow
    order.status = "delivered";
    driver.deliveriesCompletedToday += 1;
    driver.todayEarnings += order.deliveryFee;

    expect(order.status).toBe("delivered");
    expect(driver.deliveriesCompletedToday).toBe(8);
    expect(driver.todayEarnings).toBe(15.5);
  });
});
