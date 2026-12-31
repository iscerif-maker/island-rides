import { describe, it, expect } from "bun:test";
import { INITIAL_RESTAURANTS } from "../data/mockData";
import { Restaurant, MenuItem, MenuCategory } from "../types";
import { islandStore } from "../state/store";

describe("Restaurant Profile & Menu Management Invariants", () => {
  it("verifies default restaurants have opening hours configured", () => {
    INITIAL_RESTAURANTS.forEach((r) => {
      expect(r.openingHours).toBeDefined();
      expect(r.openingHours?.openTime).toBeTruthy();
      expect(r.openingHours?.closeTime).toBeTruthy();
      expect(r.openingHours?.daysOpen).toBeTruthy();
    });
  });

  it("updates restaurant profile, cover photo and operating hours", () => {
    let restaurant: Restaurant = { ...INITIAL_RESTAURANTS[0] };

    const updates: Partial<Restaurant> = {
      name: "The Shack BBQ & Sunset Bar",
      tagline: "Fresh catch & tropical cocktails on the beach",
      heroImage: "https://images.unsplash.com/photo-custom",
      openingHours: {
        openTime: "11:00 AM",
        closeTime: "11:30 PM",
        daysOpen: "Every day"
      },
      deliveryTimeMin: 15,
      deliveryTimeMax: 25,
      deliveryFee: 2.0
    };

    restaurant = { ...restaurant, ...updates };

    expect(restaurant.name).toBe("The Shack BBQ & Sunset Bar");
    expect(restaurant.tagline).toBe("Fresh catch & tropical cocktails on the beach");
    expect(restaurant.heroImage).toBe("https://images.unsplash.com/photo-custom");
    expect(restaurant.openingHours?.openTime).toBe("11:00 AM");
    expect(restaurant.openingHours?.closeTime).toBe("11:30 PM");
    expect(restaurant.deliveryFee).toBe(2.0);
  });

  it("adds a new menu category and dishes with custom options", () => {
    const restaurant: Restaurant = JSON.parse(JSON.stringify(INITIAL_RESTAURANTS[0]));
    const initialCategoriesCount = restaurant.categories.length;

    // Add category
    const newCategory: MenuCategory = {
      id: "cat-cocktails",
      name: "Island Cocktails & Beers",
      items: []
    };
    restaurant.categories.push(newCategory);
    expect(restaurant.categories.length).toBe(initialCategoriesCount + 1);

    // Add new dish
    const newDish: MenuItem = {
      id: "dish-passionfruit-mojito",
      restaurantId: restaurant.id,
      name: "Passionfruit Island Mojito",
      description: "Local white rum shaken with fresh passionfruit pulp, garden mint, lime, and crushed ice.",
      price: 4.5,
      image: "https://images.unsplash.com/photo-mojito",
      isAvailable: true,
      isPopular: true,
      options: [
        {
          id: "opt-rum",
          title: "Rum Choice",
          required: true,
          choices: [
            { id: "c1", name: "Island White Rum", extraPrice: 0 },
            { id: "c2", name: "Spiced Dark Rum", extraPrice: 1.0 }
          ]
        }
      ]
    };

    const targetCategory = restaurant.categories.find((c) => c.id === "cat-cocktails");
    targetCategory?.items.push(newDish);

    expect(targetCategory?.items.length).toBe(1);
    expect(targetCategory?.items[0].name).toBe("Passionfruit Island Mojito");
    expect(targetCategory?.items[0].options?.length).toBe(1);
    expect(targetCategory?.items[0].options?.[0].choices.length).toBe(2);

    // Update dish
    targetCategory!.items[0].price = 5.0;
    targetCategory!.items[0].isAvailable = false;
    expect(targetCategory?.items[0].price).toBe(5.0);
    expect(targetCategory?.items[0].isAvailable).toBe(false);

    // Delete dish
    targetCategory!.items = targetCategory!.items.filter((i) => i.id !== "dish-passionfruit-mojito");
    expect(targetCategory?.items.length).toBe(0);

    // Delete category
    restaurant.categories = restaurant.categories.filter((c) => c.id !== "cat-cocktails");
    expect(restaurant.categories.length).toBe(initialCategoriesCount);
  });

  it("submits food-specific customer review with tags and allows restaurant to reply directly", () => {
    islandStore.resetState();

    // Check seed order ord-seed-3 has no restaurant reply initially
    const orderBefore = islandStore.getState().orders.find((o) => o.id === "ord-seed-3");
    expect(orderBefore).toBeDefined();
    expect(orderBefore?.ratings?.review).toBe("Arrived sizzling hot even all the way to Long Set beach! Excellent flavor and generous portions.");
    expect(orderBefore?.ratings?.foodTags).toContain("Hot & Fresh");
    expect(orderBefore?.ratings?.restaurantReply).toBeUndefined();

    // Restaurant Head Chef replies to ord-seed-3
    const chefReplyText = "Thank you Elena! We pack our Long Set orders in double-insulated thermal pouches. Glad it stayed hot! 🥥";
    islandStore.replyToOrderReview("ord-seed-3", chefReplyText, "Head Chef & Owner");

    // Verify reply was saved to order ratings
    const orderAfter = islandStore.getState().orders.find((o) => o.id === "ord-seed-3");
    expect(orderAfter?.ratings?.restaurantReply).toBeDefined();
    expect(orderAfter?.ratings?.restaurantReply?.message).toBe(chefReplyText);
    expect(orderAfter?.ratings?.restaurantReply?.repliedBy).toBe("Head Chef & Owner");
    expect(orderAfter?.ratings?.restaurantReply?.repliedAt).toBe("Just now");

    // Restaurant manager edits the reply
    const updatedReplyText = "Thank you Elena! Our grill team is thrilled you loved the snapper! See you next time! 🌴";
    islandStore.replyToOrderReview("ord-seed-3", updatedReplyText, "Restaurant Manager");

    const orderUpdated = islandStore.getState().orders.find((o) => o.id === "ord-seed-3");
    expect(orderUpdated?.ratings?.restaurantReply?.message).toBe(updatedReplyText);
    expect(orderUpdated?.ratings?.restaurantReply?.repliedBy).toBe("Restaurant Manager");
  });

  it("calculates review counts, unreplied reviews, and filter groups correctly", () => {
    islandStore.resetState();

    const shackOrders = islandStore
      .getState()
      .orders.filter((o) => o.restaurantId === "rest-1" && o.ratings);

    // In initial seed, rest-1 has 3 orders with ratings:
    // ord-seed-1 (replied, 5★), ord-seed-2 (replied, 4★), ord-seed-3 (unreplied, 5★)
    expect(shackOrders.length).toBe(3);

    const unreplied = shackOrders.filter((o) => !o.ratings?.restaurantReply?.message);
    expect(unreplied.length).toBe(1);
    expect(unreplied[0].id).toBe("ord-seed-3");

    const fiveStars = shackOrders.filter((o) => o.ratings?.foodStars === 5);
    expect(fiveStars.length).toBe(2);

    // Customer places a new review with food tags
    islandStore.submitOrderRating("ord-seed-3", {
      foodStars: 5,
      driverStars: 5,
      review: "Extra crispy and juicy!",
      foodTags: ["Super Fresh", "Cooked to Perfection"]
    });

    const refreshedOrder = islandStore.getState().orders.find((o) => o.id === "ord-seed-3");
    expect(refreshedOrder?.ratings?.foodTags).toEqual(["Super Fresh", "Cooked to Perfection"]);
    expect(refreshedOrder?.ratings?.review).toBe("Extra crispy and juicy!");
  });
});
