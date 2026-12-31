import { describe, it, expect } from "bun:test";
import {
  getKhmerDishName,
  getKhmerChoiceName,
  translateInstructionToKhmer,
  DISH_KHMER_MAP,
  MODIFIER_KHMER_MAP
} from "../utils/khmerTranslation";
import { INITIAL_RESTAURANTS } from "../data/mockData";

describe("KDS Dual-Language & Visual Dish Invariants", () => {
  it("translates classic Cambodian island dishes to authentic Khmer script", () => {
    expect(getKhmerDishName("Traditional Fish Amok in Banana Leaf")).toBe("អាម៉ុកត្រីបុរាណក្នុងស្លឹកចេក");
    expect(getKhmerDishName("Beef Lok Lak with Fried Egg & Rice")).toBe("ឡុកឡាក់សាច់គោពងទាចៀន និងបាយ");
    expect(getKhmerDishName("Whole Grilled Red Snapper")).toBe("ត្រីតុកកែអាំងអំបិលម្ទេស (មួយក្បាល)");
    expect(getKhmerDishName("Fresh Whole Young Coconut")).toBe("ដូងក្រអូបស្រស់កោះរ៉ុង");
  });

  it("prioritizes explicit dish nameKhmer field when present", () => {
    const customKhmer = "ម្ហូបពិសេសប្រចាំហាង";
    expect(getKhmerDishName("Any Random Dish", customKhmer)).toBe(customKhmer);
  });

  it("translates cooking modifiers, spice levels, and sides to Khmer", () => {
    expect(getKhmerChoiceName("No Spicy")).toBe("មិនហឹរ (0/3)");
    expect(getKhmerChoiceName("Mild")).toBe("ហឹរតិចៗ (1/3)");
    expect(getKhmerChoiceName("Island Fire (Very Spicy)", "ហឹរខ្លាំង (ភ្លើងកោះ)")).toBe("ហឹរខ្លាំង (ភ្លើងកោះ)");
    expect(getKhmerChoiceName("Jasmine Steamed Rice")).toBe("បាយផ្កាម្លិះ");
  });

  it("translates customer free-text special instructions into kitchen Khmer", () => {
    expect(translateInstructionToKhmer("No spicy")).toBe("មិនហឹរ");
    expect(translateInstructionToKhmer("please no onion and extra sauce")).toContain("មិនដាក់ខ្ទឹមបារាំង");
    expect(translateInstructionToKhmer("takeaway please")).toContain("ខ្ចប់");
  });

  it("ensures all seed dishes have images and kitchen portion specifications", () => {
    for (const rest of INITIAL_RESTAURANTS) {
      for (const cat of rest.categories) {
        for (const dish of cat.items) {
          expect(dish.image).toBeDefined();
          expect(dish.image.length).toBeGreaterThan(0);
          expect(dish.nameKhmer).toBeDefined();
          expect(dish.portionSpecs).toBeDefined();
          expect(dish.portionSpecsKhmer).toBeDefined();
        }
      }
    }
  });
});
