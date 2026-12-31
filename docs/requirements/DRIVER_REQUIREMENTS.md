# 🛵 Island Panda — Driver / Courier Production Requirements

**Target User**: Local island scooter riders, moped couriers, boat transport operators.  
**Environment**: Riding scooters on dirt tracks, deep beach sand, wooden piers, and unlit rocky jungle paths. One-handed phone use, bright tropical sunlight, tropical rain, low phone battery.

---

## 1. Shift & Profile Management (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **D-SHIFT-01** | **Online / Offline Toggle** | Simple one-tap switch to start or end a delivery shift. Offline drivers receive no broadcasts. |
| **D-SHIFT-02** | **Nighttime Dark Mode** | High-contrast OLED dark theme for riding at night without blinding the rider on pitch-black jungle roads. |
| **D-SHIFT-03** | **Battery Saving Optimization** | Optimized PWA footprint that does not drain smartphone battery while tracking in the background. |
| **D-SHIFT-04** | **Language Simplicity** | Clean icon-heavy interface with local language support (Khmer / Thai / English) for ease of operation. |

---

## 2. Order Pool & Island Dispatch Rules (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **D-POOL-01** | **Broadcast Order Feed** | Real-time list of available orders ready or being prepared. Displays: Restaurant name, pickup spot, customer beach/landmark, and **cash payout**. |
| **D-POOL-02** | **One-Tap "Claim Delivery"** | First driver to tap claims the delivery; locks job to their device instantly. |
| **D-POOL-03** | **Claim Timeout / Auto-Release** | If driver claims an order but does not reach the restaurant within 12 minutes, system automatically releases the order back to the pool to prevent food sitting cold. |
| **D-POOL-04** | **Multi-Order Batching (2 Orders Max)** | Drivers can accept a second delivery if: (a) It is from the same restaurant, or (b) Delivery drop-off is along the exact same beach strip. |

---

## 3. Pickup, Navigation & Bungalow Finding (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **D-NAV-01** | **Google Maps & Apple Maps Deep Link** | Single tap opens native map app with GPS coordinates of the restaurant or customer drop-off. |
| **D-NAV-02** | **Giant Landmark Instructions Card** | High-visibility bold text block displaying bungalow directions: *"Bungalow #4, Moonlight Resort, behind the dive center, red hammock"*. |
| **D-NAV-03** | **Customer Bungalow Photo View** | Displays photo of customer porch/bungalow (if uploaded) to confirm correct drop-off spot at night. |
| **D-NAV-04** | **Direct Customer WhatsApp & Call Buttons** | 1-tap WhatsApp button pre-filled with: *"Hi, I am your Island Panda driver arriving outside your bungalow now with Order #ORD-123"*. |
| **D-NAV-05** | **Kitchen Dish Verification Checklist** | Checklist on pickup: driver confirms dish count, drinks, and sauces before leaving the restaurant. |

---

## 4. Cash Collection, Wallet & Proof of Delivery (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **D-PAY-01** | **Explicit Cash to Collect Banner** | Giant high-contrast banner: **"COLLECT $14.50 CASH"**. |
| **D-PAY-02** | **Change Calculation Guidance** | If customer specified change on checkout, screen alerts driver: *"Customer paying with $50. Give $35.50 change"*. |
| **D-PAY-03** | **Digital Bank QR Verification** | If paid via QR, driver confirms payment receipt on screen before handing over food. |
| **D-POD-01** | **Photo Proof of Delivery (POD)** | Driver snaps a quick photo of the food bag on the bungalow porch/table to confirm drop-off and protect against missing food disputes. |
| **D-WALLET-01** | **Cash Wallet & Float Reconciliation** | Tracks cash in driver pocket vs delivery earnings: Total Cash Collected, Delivery Fees Earned, and Net Owed to Restaurants. |

---

## 5. Island Safety & Emergency Fallbacks (P0/P1)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **D-SAFE-01** | **"Stuck in Sand / Scooter Breakdown" SOS** | Driver taps SOS if scooter gets stuck, tire punctures on coral trail, or engine breaks down. System immediately alerts Admin and re-dispatches order to nearest online rider. |
| **D-SAFE-02** | **Offline Order Persistence** | If cell tower loses connection while rider is travelling through dense jungle, pickup details and customer landmark notes remain fully readable offline. |
| **D-SAFE-03** | **Monsoon / Rain Surcharge Indicator** | Automatic bonus pay indicator (e.g. +$0.50 per delivery during rain) to incentivize safe driving in bad weather. |