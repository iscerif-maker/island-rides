import { KDSLanguageMode } from "../types";

/**
 * Cambodian Khmer culinary & kitchen vocabulary dictionary
 * Provides instant authentic translations for dish names, modifiers, and cooking instructions.
 */
export const DISH_KHMER_MAP: Record<string, string> = {
  // Seafood & Grill
  "Whole Grilled Red Snapper": "ត្រីតុកកែអាំងអំបិលម្ទេស (មួយក្បាល)",
  "Grilled Koh Rong Squid": "មឹកកោះរ៉ុងអាំងអំបិលម្ទេស",
  "BBQ Tiger Prawns": "បង្គាខ្លាអាំងទឹកត្រីកោះកុង",
  "Steamed Lime & Chili Sea Bass": "ត្រីតុកកែចំហុយក្រូចឆ្មាម្ទេស",
  "Koh Rong Crab Fried Rice": "បាយឆាក្តាមកោះរ៉ុងពិសេស",
  "Grilled Snapper": "ត្រីសមុទ្រអាំងអំបិលម្ទេស",
  "BBQ Squid Skewers": "ចង្កាក់មឹកអាំងទឹកត្រីកោះកុង",
  "Kampot Pepper BBQ Squid Skewers": "ចង្កាក់មឹកអាំងម្រេចខ្ចីកំពត",
  "Seafood Platter": "ថាសគ្រឿងសមុទ្រអាំងរួម",
  "Chargrilled King Prawn Platter": "ថាសបង្គាខ្លាធំអាំងទឹកត្រីកោះកុង",

  // Khmer Traditional Curries & Stir-fries
  "Traditional Fish Amok in Banana Leaf": "អាម៉ុកត្រីបុរាណក្នុងស្លឹកចេក",
  "Traditional Fish Amok": "អាម៉ុកត្រីបុរាណក្នុងស្លឹកចេក",
  "Fish Amok Curry": "អាម៉ុកត្រីបែបបុរាណ",
  "Beef Lok Lak with Fried Egg & Rice": "ឡុកឡាក់សាច់គោពងទាចៀន និងបាយ",
  "Beef Lok Lak": "ឡុកឡាក់សាច់គោម្រេចកំពត",
  "Kampot Pepper Crab": "ក្តាមឆាម្រេចខ្ចីកំពត",
  "Morning Glory with Crispy Pork": "ត្រកួនឆាសាច់ជ្រូកបំពងស្រួយ",
  "Fried Noodles Mee Cha": "មីឆាប្រហិតគ្រឿងសមុទ្រ",
  "Thai Pad Thai": "ផាត់ថៃបង្គាស្រស់",

  // Western & Pizza
  "Stonebaked Margherita": "ភីហ្សា ម៉ាហ្គារីតា ឈីស",
  "Spicy Pepperoni": "ភីហ្សា ផេបភើរ៉ូនី ហឹរ",
  "Crispy Calamari": "មឹកបំពងម្សៅស្រួយ",
  "Island Cheeseburger": "ឈីសប៊ឺហ្គឺកោះរ៉ុងពិសេស",
  "Woodfired Margherita Pizza": "ភីហ្សាដុតអុសម៉ាហ្គារីតា",
  "Pepperoni Island Pizza": "ភីហ្សាផេបភើរ៉ូនីប្រចាំកោះ",
  "Koh Touch Beach Burger": "ប៊ឺហ្គឺសាច់គោឆ្នេរកោះតូច",

  // Breakfast, Fruits & Drinks
  "Fresh Whole Young Coconut": "ដូងក្រអូបស្រស់កោះរ៉ុង",
  "Fresh Young Coconut": "ដូងក្រអូបស្រស់កោះរ៉ុង",
  "Dragonfruit Smoothie Bowl": "ស្មូតធីផ្លែស្រកានាគសុខភាព",
  "Iced Caramel Coconut Coffee": "កាហ្វេដូងខារ៉ាមែលទឹកកក",
  "Mango Sticky Rice": "បាយដំណើបស្វាយទុំខ្ទិះដូង",
  "Iced Cambodian Coffee": "កាហ្វេទឹកដោះគោទឹកកកខ្មែរ",
  "Tropical Mango Smoothie": "ស្មូតធីផ្លែស្វាយស្រស់"
};

export const MODIFIER_KHMER_MAP: Record<string, string> = {
  // Spiciness
  "No Spicy": "មិនហឹរ (0/3)",
  "Mild": "ហឹរតិចៗ (1/3)",
  "Medium": "ហឹរមធ្យម (2/3)",
  "Extra Spicy": "ហឹរខ្លាំង (3/3)",
  "No Spice": "កុំដាក់ម្ទេស",
  "Spicy": "ហឹរ",

  // Accompaniments & Rice
  "Jasmine Steamed Rice": "បាយផ្កាម្លិះ",
  "Garlic Fried Rice": "បាយឆាខ្ទឹមស",
  "French Fries": "ដំឡូងបារាំងបំពង",
  "No Rice": "មិនយកបាយ",
  "Extra Rice": "ថែមបាយស",

  // Preparation & Drinks
  "Fresh Cut Lime": "ក្រូចឆ្មាកាត់ស្រស់",
  "No Ice": "មិនដាក់ទឹកកក",
  "Less Ice": "ទឹកកកតិច",
  "Normal Ice": "ទឹកកកធម្មតា",
  "No Sugar": "មិនដាក់ស្ករ",
  "Less Sugar": "ស្ករតិច (50%)",
  "Normal Sugar": "ស្ករធម្មតា",
  "With Straw": "សុំទុយោ",
  "No Straw": "មិនយកទុយោ",
  "Chili Fish Sauce": "ទឹកត្រីម្ទេស",
  "Kampot Pepper Sauce": "ទឹកម្រេចក្រូចឆ្មាកំពត"
};

export const COMMON_NOTES_KHMER_MAP: Record<string, string> = {
  "no spicy": "មិនហឹរ",
  "extra spicy": "ហឹរខ្លាំង",
  "no onion": "មិនដាក់ខ្ទឹមបារាំង",
  "no onions": "មិនដាក់ខ្ទឹមបារាំង",
  "no garlic": "មិនដាក់ខ្ទឹមស",
  "no msg": "មិនដាក់ប៊ីចេង",
  "takeaway": "ខ្ចប់",
  "take away": "ខ្ចប់",
  "pack separately": "ដាក់ថង់ដោយឡែក",
  "extra sauce": "ថែមទឹកជ្រលក់",
  "extra lime": "ថែមក្រូចឆ្មា",
  "well done": "ឆ្អិនល្អ",
  "separate box": "ដាក់ប្រអប់ដាច់ដោយឡែក"
};

/**
 * Returns Khmer translation for dish name, falling back to dictionary or cleaned English
 */
export function getKhmerDishName(name: string, explicitKhmer?: string): string {
  if (explicitKhmer) return explicitKhmer;
  if (DISH_KHMER_MAP[name]) return DISH_KHMER_MAP[name];

  // Partial match lookups
  for (const [enKey, khVal] of Object.entries(DISH_KHMER_MAP)) {
    if (name.toLowerCase().includes(enKey.toLowerCase()) || enKey.toLowerCase().includes(name.toLowerCase())) {
      return khVal;
    }
  }

  return name;
}

/**
 * Returns Khmer translation for modifier / option choice
 */
export function getKhmerChoiceName(choice: string, explicitKhmer?: string): string {
  if (explicitKhmer) return explicitKhmer;
  if (MODIFIER_KHMER_MAP[choice]) return MODIFIER_KHMER_MAP[choice];

  const lower = choice.toLowerCase().trim();
  for (const [k, v] of Object.entries(MODIFIER_KHMER_MAP)) {
    if (k.toLowerCase() === lower) return v;
  }

  return choice;
}

/**
 * Translates customer free-text special instructions into Khmer
 */
export function translateInstructionToKhmer(text?: string): string | null {
  if (!text || !text.trim()) return null;
  const cleaned = text.trim().toLowerCase();

  // Exact matches
  if (COMMON_NOTES_KHMER_MAP[cleaned]) {
    return COMMON_NOTES_KHMER_MAP[cleaned];
  }

  // Substring keyword matches
  const matchedTranslations: string[] = [];
  for (const [key, khmer] of Object.entries(COMMON_NOTES_KHMER_MAP)) {
    if (cleaned.includes(key)) {
      matchedTranslations.push(khmer);
    }
  }

  if (matchedTranslations.length > 0) {
    return matchedTranslations.join(" • ");
  }

  return null;
}

/**
 * KDS UI bilingual copy dictionary
 */
export const KDS_I18N = {
  header: {
    kdsTitle: { en: "Kitchen Display System", km: "ប្រព័ន្ធបង្ហាញផ្ទះបាយ (KDS)" },
    liveOrders: { en: "Live Island Orders", km: "ការបញ្ជាទិញផ្ទាល់លើកោះ" },
    activeSiren: { en: "Audio Alert Siren Active", km: "សំឡេងរោទិ៍បញ្ជាទិញកំពុងបើក" }
  },
  columns: {
    newIncoming: { en: "New Orders", km: "ការបញ្ជាទិញថ្មី" },
    cooking: { en: "Cooking / In Prep", km: "កំពុងចម្អិន" },
    readyForDriver: { en: "Ready For Driver", km: "រួចរាល់សម្រាប់អ្នកដឹក" }
  },
  actions: {
    acceptOrder: { en: "Accept Order", km: "ទទួលការបញ្ជា" },
    startCooking: { en: "Start Cooking", km: "ចាប់ផ្តើមចម្អិន" },
    markReady: { en: "Order Ready for Pickup", km: "ម្ហូបរួចរាល់សម្រាប់ដឹក" },
    delayRush: { en: "Delay +15m", km: "ពន្យារ ១៥ នាទី" },
    inspectPlating: { en: "View Plating", km: "ពិនិត្យការរៀបចំចាន" },
    close: { en: "Close", km: "បិទ" }
  },
  status: {
    portionSpec: { en: "Kitchen Prep Spec", km: "ស្តង់ដាររៀបចំផ្ទះបាយ" },
    customerNotes: { en: "Customer Note", km: "ចំណាំរបស់អតិថិជន" },
    destination: { en: "Delivery Zone", km: "តំបន់ដឹកជញ្ជូន" },
    autoPayout: { en: "Instant KHQR Payout", km: "ប្រាក់ទូទាត់ភ្លាមៗតាម KHQR" }
  }
};
