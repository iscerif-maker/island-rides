import { Restaurant, Driver, IslandZone, CustomerProfile, Order, CartItem } from "../types";

export function createSampleKHQRDataUrl(name: string, bakongId: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380" width="300" height="380">
    <defs>
      <linearGradient id="khqrGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#E1251B" />
        <stop offset="100%" stop-color="#990000" />
      </linearGradient>
    </defs>
    <rect width="300" height="380" rx="20" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
    <path d="M 0 20 Q 0 0 20 0 L 280 0 Q 300 0 300 20 L 300 70 L 0 70 Z" fill="url(#khqrGrad)"/>
    <text x="150" y="44" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="22" font-weight="900" text-anchor="middle" letter-spacing="2">KHQR</text>
    <text x="150" y="60" fill="#FEE2E2" font-family="Arial, sans-serif" font-size="10" font-weight="bold" text-anchor="middle">BAKONG INSTANT PAY</text>
    
    <text x="150" y="96" fill="#111827" font-family="Arial, sans-serif" font-size="14" font-weight="bold" text-anchor="middle">${name}</text>
    <text x="150" y="112" fill="#6B7280" font-family="Arial, sans-serif" font-size="11" text-anchor="middle">${bakongId}</text>

    <rect x="35" y="125" width="230" height="230" rx="12" fill="#F9FAFB" stroke="#E5E7EB" stroke-width="1.5"/>
    <rect x="50" y="140" width="55" height="55" rx="8" fill="#111827"/>
    <rect x="58" y="148" width="39" height="39" rx="4" fill="#FFFFFF"/>
    <rect x="66" y="156" width="23" height="23" rx="2" fill="#111827"/>

    <rect x="195" y="140" width="55" height="55" rx="8" fill="#111827"/>
    <rect x="203" y="148" width="39" height="39" rx="4" fill="#FFFFFF"/>
    <rect x="211" y="156" width="23" height="23" rx="2" fill="#111827"/>

    <rect x="50" y="285" width="55" height="55" rx="8" fill="#111827"/>
    <rect x="58" y="293" width="39" height="39" rx="4" fill="#FFFFFF"/>
    <rect x="66" y="301" width="23" height="23" rx="2" fill="#111827"/>

    <g fill="#1F2937">
      <rect x="120" y="145" width="14" height="14" rx="2"/>
      <rect x="142" y="145" width="14" height="14" rx="2"/>
      <rect x="164" y="145" width="14" height="14" rx="2"/>
      <rect x="120" y="170" width="28" height="14" rx="2"/>
      <rect x="156" y="170" width="22" height="14" rx="2"/>

      <rect x="120" y="200" width="14" height="25" rx="2"/>
      <rect x="142" y="210" width="16" height="15" rx="2"/>
      <rect x="166" y="200" width="20" height="25" rx="2"/>
      <rect x="195" y="205" width="24" height="20" rx="2"/>
      <rect x="226" y="205" width="24" height="20" rx="2"/>

      <rect x="120" y="240" width="22" height="22" rx="2"/>
      <rect x="150" y="240" width="20" height="22" rx="2"/>
      <rect x="178" y="240" width="14" height="22" rx="2"/>
      <rect x="200" y="235" width="50" height="14" rx="2"/>

      <rect x="120" y="275" width="30" height="16" rx="2"/>
      <rect x="158" y="275" width="25" height="28" rx="2"/>
      <rect x="190" y="260" width="20" height="30" rx="2"/>
      <rect x="218" y="260" width="32" height="15" rx="2"/>
      <rect x="218" y="285" width="32" height="18" rx="2"/>

      <rect x="120" y="300" width="25" height="40" rx="2"/>
      <rect x="155" y="315" width="40" height="25" rx="2"/>
      <rect x="205" y="315" width="45" height="25" rx="2"/>
    </g>

    <circle cx="150" cy="240" r="18" fill="#E1251B" stroke="#FFFFFF" stroke-width="3"/>
    <text x="150" y="246" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="16" font-weight="900" text-anchor="middle">$</text>
    <text x="150" y="368" fill="#9CA3AF" font-family="Arial, sans-serif" font-size="9" text-anchor="middle">SCAN TO PAY VIA ANY BANK APP</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const ISLAND_ZONES: IslandZone[] = [
  {
    id: "koh_touch",
    name: "Koh Touch (Port & Village)",
    description: "Main arrival pier, restaurants, nightlife, and village street.",
    connectedZoneIds: ["koh_touch", "long_set", "sok_san", "coconut_beach", "prek_svay"]
  },
  {
    id: "long_set",
    name: "Long Set Beach (4K Beach)",
    description: "Wide white sand beach with bungalow resorts, connected by coast road.",
    connectedZoneIds: ["long_set", "koh_touch", "coconut_beach", "sok_san"]
  },
  {
    id: "sok_san",
    name: "Sok San Beach & Village",
    description: "West coast 7km beach, fishing village & resorts via central concrete road.",
    connectedZoneIds: ["sok_san", "koh_touch", "prek_svay", "long_set"]
  },
  {
    id: "coconut_beach",
    name: "Coconut Beach & Pagoda Beach",
    description: "Tamalang Bay luxury resorts and quiet beaches via eastern road.",
    connectedZoneIds: ["coconut_beach", "koh_touch", "long_set", "prek_svay"]
  },
  {
    id: "prek_svay",
    name: "Prek Svay Fishing Village",
    description: "Traditional mangrove river village in the north of Koh Rong.",
    connectedZoneIds: ["prek_svay", "koh_touch", "sok_san", "coconut_beach"]
  },
  {
    id: "lonely_beach",
    name: "Lonely Beach (North Tip)",
    description: "Isolated off-grid northern eco-resort (boat charter or foot trail only).",
    connectedZoneIds: ["lonely_beach"]
  }
];

export const INITIAL_CUSTOMER_PROFILE: CustomerProfile = {
  id: "cust-1",
  name: "Alex Traveler",
  phone: "+855 96 888 9999",
  isVerified: true,
  language: "en",
  savedLocations: [
    {
      id: "loc-1",
      label: "My Bungalow (Long Set Resort)",
      islandArea: "Long Set Beach (4K Resort Strip)",
      zoneId: "long_set",
      landmark: "Bungalow #4, beachfront, blue hammock on porch",
      coords: { x: 82, y: 64 }
    },
    {
      id: "loc-2",
      label: "Koh Touch Speed Ferry Pier",
      islandArea: "Koh Touch (Main Pier & Beach)",
      zoneId: "koh_touch",
      landmark: "Wooden waiting bench under palms in front of Buva Sea ticket office",
      coords: { x: 74, y: 72 }
    },
    {
      id: "loc-3",
      label: "Sok San Beach Villa",
      islandArea: "Sok San Beach (7km White Sand)",
      zoneId: "sok_san",
      landmark: "Beachfront Villa #12, next to the coconut palm grove",
      coords: { x: 32, y: 55 }
    }
  ]
};

export const INITIAL_RESTAURANTS: Restaurant[] = [
  {
    id: "rest-1",
    name: "The Shack BBQ & Seafood",
    tagline: "Fresh catch grilled on coconut husks by the pier",
    cuisine: ["Seafood", "BBQ", "Khmer Grill"],
    rating: 4.9,
    reviewCount: 142,
    deliveryTimeMin: 25,
    deliveryTimeMax: 35,
    deliveryFee: 1.25,
    heroImage: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
    logoImage: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80",
    islandArea: "Koh Touch Beachfront Pier",
    zoneId: "koh_touch",
    mapCoords: { x: 74, y: 72 },
    isOpen: true,
    isBusyMode: false,
    khqrMerchantName: "The Shack BBQ Koh Rong",
    bakongAccountId: "theshack.kohrong@aba",
    khqrImage: createSampleKHQRDataUrl("The Shack BBQ Koh Rong", "theshack.kohrong@aba"),
    openingHours: { openTime: "11:00 AM", closeTime: "10:30 PM", daysOpen: "Daily" },
    categories: [
      {
        id: "cat-1-1",
        name: "Island Specialties",
        items: [
          {
            id: "dish-101",
            restaurantId: "rest-1",
            name: "Whole Grilled Red Snapper",
            nameKhmer: "ត្រីតុកកែអាំងអំបិលម្ទេស (មួយក្បាល)",
            description: "Freshly caught morning snapper seasoned with sea salt, garlic chili glaze, served with lime dip & coconut rice.",
            descriptionKhmer: "ត្រីសមុទ្រស្រស់ពេលព្រឹកប្រឡាក់អំបិលសមុទ្រ ខ្ទឹមស ម្ទេស អាំងលើធ្យូងស្រកីដូង ជាមួយទឹកត្រីកោះកុង និងបាយដូង។",
            price: 12.0,
            image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80",
            portionSpecs: "1x Whole Red Snapper (~450g), 1 bowl coconut rice, lime wedge, Koh Rong chili dip",
            portionSpecsKhmer: "ត្រីក្រហម ១ក្បាល (ប្រហែល ៤៥០ក្រាម), បាយដូង ១ចាន, ក្រូចឆ្មា ១ចំណិត, ទឹកត្រីកោះកុង",
            isAvailable: true,
            isPopular: true,
            portionLimit: 8,
            portionsRemaining: 8,
            dietaryTags: ["Seafood", "Gluten-Free"],
            options: [
              {
                id: "opt-spice",
                title: "Chili Level",
                titleKhmer: "កម្រិតជាតិហឹរ",
                required: true,
                choices: [
                  { id: "mild", name: "Mild Lime & Garlic", nameKhmer: "ហឹរតិច ខ្ទឹមក្រូចឆ្មា", extraPrice: 0 },
                  { id: "medium", name: "Medium Birds Eye Chili", nameKhmer: "ហឹរមធ្យម ម្ទេសអាចម៍សត្វ", extraPrice: 0 },
                  { id: "island_hot", name: "Island Fire (Very Spicy)", nameKhmer: "ហឹរខ្លាំង (ភ្លើងកោះ)", extraPrice: 0 }
                ]
              }
            ]
          },
          {
            id: "dish-102",
            restaurantId: "rest-1",
            name: "Kampot Pepper BBQ Squid Skewers",
            nameKhmer: "ចង្កាក់មឹកអាំងម្រេចខ្ចីកំពត",
            description: "Tender local squid skewers chargrilled with sweet soy and fresh green Kampot peppercorns.",
            descriptionKhmer: "មឹកស្រស់កោះរ៉ុងអាំងលើចង្ក្រានធ្យូងជាមួយទឹកស៊ីអ៊ីវផ្អែម និងម្រេចខ្ចីកំពតឈ្ងុយឆ្ងាញ់។",
            price: 7.5,
            image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=600&q=80",
            portionSpecs: "3x Large Squid Skewers (220g), fresh green Kampot pepper sprig, lime sauce",
            portionSpecsKhmer: "ចង្កាក់មឹកធំ ៣ចង្កាក់ (២២០ក្រាម), ម្រេចខ្ចី ១កួរ, ទឹកជ្រលក់",
            isAvailable: true,
            isPopular: true,
            portionLimit: 12,
            portionsRemaining: 12,
            dietaryTags: ["Seafood"],
            options: [
              {
                id: "opt-side",
                title: "Choice of Side",
                titleKhmer: "ជម្រើសបន្ថែម",
                required: false,
                choices: [
                  { id: "rice", name: "Fragrant Jasmine Rice", nameKhmer: "បាយផ្កាម្លិះឈ្ងុយ", extraPrice: 1.0 },
                  { id: "fries", name: "Crispy Potato Wedges", nameKhmer: "ដំឡូងបំពងស្រួយ", extraPrice: 2.0 }
                ]
              }
            ]
          }
        ]
      },
      {
        id: "cat-1-2",
        name: "Cold Drinks & Coconuts",
        items: [
          {
            id: "dish-103",
            restaurantId: "rest-1",
            name: "Fresh Whole Young Coconut",
            nameKhmer: "ដូងក្រអូបស្រស់កោះរ៉ុង",
            description: "Chilled young coconut cleaved open with a straw and spoon.",
            descriptionKhmer: "ដូងខ្ចីត្រជាក់ស្រស់ ចិតចំហរបំពង់បឺត និងស្លាបព្រាកោសសាច់។",
            price: 2.5,
            image: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=600&q=80",
            portionSpecs: "1x Chilled Whole Coconut, paper straw, wooden spoon",
            portionSpecsKhmer: "ដូងត្រជាក់ ១ផ្លែ, ទុយោធម្មជាតិ, ស្លាបព្រាឈើ",
            isAvailable: true,
            isPopular: true,
            portionLimit: 20,
            portionsRemaining: 20,
            dietaryTags: ["Vegan", "Gluten-Free"]
          },
          {
            id: "dish-104",
            restaurantId: "rest-1",
            name: "Angkor Island Draft Can (Chilled)",
            nameKhmer: "ស្រាបៀរអង្គរកំប៉ុងត្រជាក់",
            description: "Ice cold 330ml can delivered in insulated foil.",
            descriptionKhmer: "ស្រាបៀរអង្គរ ៣៣០មីលីលីត្រ ត្រជាក់ស្រេប វេចខ្ចប់ក្នុងក្រដាសរក្សាភាពត្រជាក់។",
            price: 1.5,
            image: "https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=600&q=80",
            portionSpecs: "1x 330ml Chilled Beer Can in thermal sleeve",
            portionSpecsKhmer: "ស្រាបៀរកំប៉ុងត្រជាក់ ៣៣០មីលីលីត្រ",
            isAvailable: true
          }
        ]
      }
    ]
  },
  {
    id: "rest-2",
    name: "Mama Samnang Local Kitchen",
    tagline: "Authentic homemade curry, lok lak and stir-fries",
    cuisine: ["Khmer", "Thai", "Curry & Rice"],
    rating: 4.8,
    reviewCount: 218,
    deliveryTimeMin: 20,
    deliveryTimeMax: 30,
    deliveryFee: 1.25,
    heroImage: "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80",
    logoImage: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=200&q=80",
    islandArea: "Koh Touch Village Hill Path",
    zoneId: "koh_touch",
    mapCoords: { x: 70, y: 75 },
    isOpen: true,
    khqrMerchantName: "Mama Samnang Kitchen",
    bakongAccountId: "mamasamnang@aclb",
    khqrImage: createSampleKHQRDataUrl("Mama Samnang Kitchen", "mamasamnang@aclb"),
    openingHours: { openTime: "08:00 AM", closeTime: "09:00 PM", daysOpen: "Daily" },
    categories: [
      {
        id: "cat-2-1",
        name: "Signature Curries & Stir-fries",
        items: [
          {
            id: "dish-201",
            restaurantId: "rest-2",
            name: "Traditional Fish Amok in Banana Leaf",
            nameKhmer: "អាម៉ុកត្រីបុរាណក្នុងស្លឹកចេក",
            description: "Steamed ocean fish fillet in rich lemongrass coconut kroeung cream with noni leaves.",
            descriptionKhmer: "សាច់ត្រីសមុទ្រស្រស់ចំហុយជាមួយគ្រឿងការីស្លឹកគ្រៃខ្ទិះដូង និងស្លឹកញរុំស្លឹកចេក។",
            price: 6.5,
            image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
            portionSpecs: "Steamed banana leaf basket (200g fillet), thick coconut cream, red chili kaffir garnish",
            portionSpecsKhmer: "កន្ទោងស្លឹកចេកចំហុយ (សាច់ត្រី ២០០ក្រាម), ស្រោចក្បាលខ្ទិះដូង, ម្ទេសដៃនាង និងស្លឹកក្រូចសើច",
            isAvailable: true,
            isPopular: true,
            options: [
              {
                id: "amok-protein",
                title: "Protein Option",
                titleKhmer: "ជម្រើសសាច់",
                required: true,
                choices: [
                  { id: "fish", name: "Fresh White Fish (Classic)", nameKhmer: "សាច់ត្រីសមុទ្រស្រស់", extraPrice: 0 },
                  { id: "chicken", name: "Free-range Chicken", nameKhmer: "សាច់មាន់ស្រែ", extraPrice: 0 },
                  { id: "tofu", name: "Fried Tofu & Veggies (Vegetarian)", nameKhmer: "តៅហ៊ូបំពង និងបន្លែ (បួស)", extraPrice: 0 }
                ]
              }
            ]
          },
          {
            id: "dish-202",
            restaurantId: "rest-2",
            name: "Beef Lok Lak with Fried Egg & Rice",
            nameKhmer: "ឡុកឡាក់សាច់គោពងទាចៀន និងបាយ",
            description: "Wok-seared beef tenderloin cubes in sweet-savory gravy served over crisp lettuce, tomato, fried egg, and black pepper lime dipping sauce.",
            descriptionKhmer: "សាច់គោផាត់ក្នុងខ្ទះឆាក្តៅជាមួយទឹកប្រេងខ្យង លើសាឡាត់ ប៉េងប៉ោះ ពងទាចៀន និងទឹកម្រេចក្រូចឆ្មាកំពត។",
            price: 6.0,
            image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
            portionSpecs: "180g beef tenderloin cubes, 1 sunny fried egg, jasmine rice, Kampot pepper dip",
            portionSpecsKhmer: "សាច់គោបន្ទះ ១៨០ក្រាម, ពងទាចៀន ១គ្រាប់, បាយស, ទឹកម្រេចក្រូចឆ្មា",
            isAvailable: true,
            isPopular: true
          }
        ]
      }
    ]
  },
  {
    id: "rest-3",
    name: "Driftwood Woodfired Pizza & Bar",
    tagline: "Crispy thin-crust stonebaked pizza on 4K Beach sand",
    cuisine: ["Pizza", "Italian", "Finger Food"],
    rating: 4.7,
    reviewCount: 95,
    deliveryTimeMin: 30,
    deliveryTimeMax: 40,
    deliveryFee: 1.25,
    heroImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    logoImage: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=200&q=80",
    islandArea: "Long Set Beach (4K Beach)",
    zoneId: "long_set",
    mapCoords: { x: 82, y: 64 },
    isOpen: true,
    khqrMerchantName: "Driftwood Pizza 4K",
    bakongAccountId: "driftwood.kohrong@aba",
    khqrImage: createSampleKHQRDataUrl("Driftwood Pizza 4K", "driftwood.kohrong@aba"),
    openingHours: { openTime: "12:00 PM", closeTime: "10:00 PM", daysOpen: "Tue - Sun" },
    categories: [
      {
        id: "cat-3-1",
        name: "12-Inch Stonebaked Pizzas",
        items: [
          {
            id: "dish-301",
            restaurantId: "rest-3",
            name: "The Beachcomber Margherita",
            nameKhmer: "ភីហ្សា ម៉ាហ្គារីតា ដុតអុស",
            description: "San Marzano tomato base, fresh buffalo mozzarella, fresh basil, and extra virgin olive oil.",
            descriptionKhmer: "ទឹកជ្រលក់ប៉េងប៉ោះ San Marzano, ឈីសម៉ូហ្សារ៉េឡាស្រស់, ស្លឹកបាស៊ីលិក និងប្រេងអូលីវព្រហ្មចារី។",
            price: 8.5,
            image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80",
            portionSpecs: "12-inch 8-slice thin crust, melted mozzarella, fresh basil leaves",
            portionSpecsKhmer: "ភីហ្សាម្សៅស្តើង ១២អ៊ីញ ៨ចំណិត, ឈីសម៉ូហ្សារ៉េឡា, ស្លឹកបាស៊ីលិក",
            isAvailable: true,
            isPopular: true
          }
        ]
      }
    ]
  },
  {
    id: "rest-4",
    name: "Sok San Seafood & Sunset Grill",
    tagline: "Catch of the day, Khmer curries and tropical shakes",
    cuisine: ["Seafood", "Khmer", "Barbecue"],
    rating: 4.9,
    reviewCount: 112,
    deliveryTimeMin: 25,
    deliveryTimeMax: 35,
    deliveryFee: 1.25,
    heroImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    logoImage: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80",
    islandArea: "Sok San Village West Coast",
    zoneId: "sok_san",
    mapCoords: { x: 26, y: 44 },
    isOpen: true,
    khqrMerchantName: "Sok San Sunset Grill",
    bakongAccountId: "soksan.grill@wing",
    khqrImage: createSampleKHQRDataUrl("Sok San Sunset Grill", "soksan.grill@wing"),
    openingHours: { openTime: "10:00 AM", closeTime: "10:00 PM", daysOpen: "Daily" },
    categories: [
      {
        id: "cat-4-1",
        name: "West Coast BBQ & Bowls",
        items: [
          {
            id: "dish-401",
            restaurantId: "rest-4",
            name: "Chargrilled King Prawn Platter",
            nameKhmer: "ថាសបង្គាខ្លាធំអាំងទឹកត្រីកោះកុង",
            description: "4 giant Koh Rong king prawns brushed with garlic herb butter, served with chili salt & green pepper dip.",
            descriptionKhmer: "បង្គាខ្លាកោះរ៉ុងធំ ៤ក្បាល លាបប៊័រខ្ទឹមសអាំងលើធ្យូង ជាមួយអំបិលម្ទេស និងទឹកត្រីកោះកុង។",
            price: 13.5,
            image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=600&q=80",
            portionSpecs: "4x Jumbo King Prawns (~320g), garlic herb glaze, Koh Kong lime dip",
            portionSpecsKhmer: "បង្គាខ្លាធំ ៤ក្បាល (ប្រហែល ៣២០ក្រាម), លាបប៊័រខ្ទឹមស, ទឹកត្រីកោះកុង",
            isAvailable: true,
            isPopular: true
          }
        ]
      }
    ]
  },
  {
    id: "rest-5",
    name: "Pagoda Palms & Smoothies",
    tagline: "Tropical fruit bowls, iced coffees & bakery",
    cuisine: ["Breakfast", "Smoothies", "Coffee & Bakery"],
    rating: 4.9,
    reviewCount: 88,
    deliveryTimeMin: 15,
    deliveryTimeMax: 25,
    deliveryFee: 1.25,
    heroImage: "https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=800&q=80",
    logoImage: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80",
    islandArea: "Pagoda Beach Resort Strip",
    zoneId: "coconut_beach",
    mapCoords: { x: 72, y: 32 },
    isOpen: true,
    khqrMerchantName: "Pagoda Palms Cafe",
    bakongAccountId: "pagodapalms@aba",
    khqrImage: createSampleKHQRDataUrl("Pagoda Palms Cafe", "pagodapalms@aba"),
    openingHours: { openTime: "07:30 AM", closeTime: "06:00 PM", daysOpen: "Daily" },
    categories: [
      {
        id: "cat-5-1",
        name: "Fresh Bowls & Juices",
        items: [
          {
            id: "dish-501",
            restaurantId: "rest-5",
            name: "Dragonfruit & Mango Smoothie Bowl",
            nameKhmer: "ស្មូតធីផ្លែស្រកានាគ និងស្វាយ",
            description: "Blended frozen pink pitaya, banana and coconut milk topped with toasted granola, chia seeds, and sliced mango.",
            descriptionKhmer: "ផ្លែស្រកានាគក្រហមកកកិនជាមួយចេក និងខ្ទិះដូង រោយគ្រាប់ធញ្ញជាតិ គ្រាប់ជី និងចំណិតស្វាយទុំ។",
            price: 5.5,
            image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=600&q=80",
            portionSpecs: "Chilled coconut bowl (350ml smoothie base), mango fan, toasted granola",
            portionSpecsKhmer: "ចានត្រឡោកដូងត្រជាក់ (ស្មូតធី ៣៥០មីលីលីត្រ), ស្វាយទុំកាត់កង្ហារ, គ្រាប់ធញ្ញជាតិ",
            isAvailable: true,
            isPopular: true
          }
        ]
      }
    ]
  }
];

export const INITIAL_DRIVERS: Driver[] = [
  {
    id: "drv-1",
    name: "Sophat K.",
    phone: "+855 96 234 5678",
    scooter: "Honda Wave 110 (Red)",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    isOnline: true,
    currentLocation: { x: 74, y: 72 },
    deliveriesCompletedToday: 7,
    todayEarnings: 14.0,
    khqrRecipientName: "Sophat K. Courier",
    bakongAccountId: "sophat.k@aba",
    khqrImage: createSampleKHQRDataUrl("Sophat K. (Courier)", "sophat.k@aba"),
    cashWallet: {
      totalCollected: 85.5,
      feesEarned: 14.0,
      tipsEarned: 3.5
    }
  },
  {
    id: "drv-2",
    name: "Vannak P.",
    phone: "+855 88 765 4321",
    scooter: "Yamaha Scoopy 125 (White)",
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
    isOnline: true,
    currentLocation: { x: 30, y: 46 },
    deliveriesCompletedToday: 5,
    todayEarnings: 10.0,
    khqrRecipientName: "Vannak P. Courier",
    bakongAccountId: "vannak.p@wing",
    khqrImage: createSampleKHQRDataUrl("Vannak P. (Courier)", "vannak.p@wing"),
    cashWallet: {
      totalCollected: 62.0,
      feesEarned: 10.0,
      tipsEarned: 2.0
    }
  }
];

export const ISLAND_AREAS = [
  { name: "Koh Touch (Main Pier & Beach)", zoneId: "koh_touch", coords: { x: 74, y: 72 } },
  { name: "Koh Touch (Village Hill Road)", zoneId: "koh_touch", coords: { x: 70, y: 75 } },
  { name: "Long Set Beach (4K Resort Strip)", zoneId: "long_set", coords: { x: 82, y: 64 } },
  { name: "Sok San Village (Fishing Pier)", zoneId: "sok_san", coords: { x: 26, y: 44 } },
  { name: "Sok San Beach (7km White Sand)", zoneId: "sok_san", coords: { x: 32, y: 55 } },
  { name: "Coconut Beach & Resort", zoneId: "coconut_beach", coords: { x: 76, y: 42 } },
  { name: "Pagoda Beach (Tamalang Bay)", zoneId: "coconut_beach", coords: { x: 70, y: 30 } },
  { name: "Prek Svay Mangrove River Pier", zoneId: "prek_svay", coords: { x: 50, y: 18 } },
  { name: "Lonely Beach Eco-Resort", zoneId: "lonely_beach", coords: { x: 38, y: 10 } }
];

// The three past orders below were all placed at the first restaurant.
const SEED_RESTAURANT = INITIAL_RESTAURANTS[0];

const SEED_RESTAURANT_FIELDS = {
  restaurantId: SEED_RESTAURANT.id,
  restaurantName: SEED_RESTAURANT.name,
  restaurantArea: SEED_RESTAURANT.islandArea,
  restaurantZoneId: SEED_RESTAURANT.zoneId,
  restaurantCoords: SEED_RESTAURANT.mapCoords
};

function seedCartItem(dishId: string, quantity: number): CartItem {
  const menuItem = SEED_RESTAURANT.categories
    .flatMap((category) => category.items)
    .find((item) => item.id === dishId);
  if (!menuItem) {
    throw new Error(`Seed order dish ${dishId} is not on the menu`);
  }
  return {
    id: `seed-${dishId}`,
    menuItem,
    restaurantId: SEED_RESTAURANT.id,
    restaurantName: SEED_RESTAURANT.name,
    quantity,
    selectedOptions: [],
    itemTotal: menuItem.price * quantity
  };
}

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-seed-1",
    customerName: "Sophie Martin",
    customerPhone: "+855 96 123 4567",
    ...SEED_RESTAURANT_FIELDS,
    items: [seedCartItem("dish-101", 1), seedCartItem("dish-103", 2)],
    subtotal: 16.0,
    deliveryFee: 1.25,
    serviceFee: 0.75,
    courierTip: 1.5,
    total: 19.5,
    paymentMethod: "qr",
    status: "delivered",
    landmark: "Treehouse Bungalow #4, Koh Touch Beach",
    islandArea: "Koh Touch (Main Pier & Beach)",
    deliveryZoneId: "koh_touch",
    deliveryCoords: { x: 74, y: 72 },
    driverId: "drv-1",
    driverName: "Dara S.",
    ecoCutlery: false,
    substitutionPreference: "chef",
    ratings: {
      foodStars: 5,
      driverStars: 5,
      review: "Whole grilled red snapper was exceptionally fresh! The lime chili glaze is outstanding. Coconut rice was warm and fragrant.",
      foodTags: ["Super Fresh", "Perfect Seasoning", "Generous Portion"],
      createdAt: "Today, 1:15 PM",
      restaurantReply: {
        message: "Thank you so much, Sophie! Our fishermen brought that snapper in just before noon. Delighted you loved the garlic-lime glaze! 🙏",
        repliedAt: "Today, 1:40 PM",
        repliedBy: "Head Chef & Owner"
      }
    },
    createdAt: "Today, 12:30 PM"
  },
  {
    id: "ord-seed-2",
    customerName: "Alexandre Dupont",
    customerPhone: "+855 70 888 999",
    ...SEED_RESTAURANT_FIELDS,
    items: [seedCartItem("dish-102", 2)],
    subtotal: 15.0,
    deliveryFee: 1.25,
    serviceFee: 0.75,
    courierTip: 1.0,
    total: 18.0,
    paymentMethod: "cash",
    status: "delivered",
    landmark: "Pier View Guesthouse, Room 12",
    islandArea: "Koh Touch (Village Hill Road)",
    deliveryZoneId: "koh_touch",
    deliveryCoords: { x: 72, y: 74 },
    driverId: "drv-2",
    driverName: "Vannak P.",
    ecoCutlery: true,
    substitutionPreference: "call",
    ratings: {
      foodStars: 4,
      driverStars: 5,
      review: "Squid was very tender and smoky. Could have used a bit more crushed Kampot peppercorns on the side for extra kick.",
      foodTags: ["Tender & Smoky", "Quick Delivery"],
      createdAt: "Yesterday, 7:20 PM",
      restaurantReply: {
        message: "Thanks for the feedback Alexandre! We'll make sure the kitchen packs an extra tub of crushed green peppercorns for spice lovers. Next time just leave a note! 🌿",
        repliedAt: "Yesterday, 8:05 PM",
        repliedBy: "Kitchen Manager"
      }
    },
    createdAt: "Yesterday, 6:40 PM"
  },
  {
    id: "ord-seed-3",
    customerName: "Elena Rostova",
    customerPhone: "+855 12 456 789",
    ...SEED_RESTAURANT_FIELDS,
    items: [seedCartItem("dish-101", 1)],
    subtotal: 12.0,
    deliveryFee: 1.25,
    serviceFee: 0.75,
    courierTip: 2.0,
    total: 16.0,
    paymentMethod: "qr",
    status: "delivered",
    landmark: "Beachfront Villa B, Long Set",
    islandArea: "Long Set Beach (4K Resort Strip)",
    deliveryZoneId: "long_set",
    deliveryCoords: { x: 82, y: 64 },
    driverId: "drv-1",
    driverName: "Dara S.",
    ecoCutlery: true,
    substitutionPreference: "refund",
    ratings: {
      foodStars: 5,
      driverStars: 5,
      review: "Arrived sizzling hot even all the way to Long Set beach! Excellent flavor and generous portions.",
      foodTags: ["Hot & Fresh", "Generous Portion", "Great Packaging"],
      createdAt: "Today, 3:10 PM"
    },
    createdAt: "Today, 2:15 PM"
  }
];
