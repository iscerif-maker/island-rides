# 📱 Island Panda — Customer (User) Production Requirements

**Target User**: Island tourists, backpackers, resort guests, digital nomads, and local residents.  
**Environment**: Mobile browsers (Safari on iOS, Chrome on Android), intermittent 3G/4G connectivity, sandy beaches, unlit jungle trails, resort bungalows without street names.

---

## 1. Authentication & Profile Management (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **C-AUTH-01** | **Phone / WhatsApp OTP Login** | Fast sign-in via phone number with SMS or WhatsApp OTP verification. No complex email/password requirements. |
| **C-AUTH-02** | **Guest Checkout with Instant Verification** | Allow immediate ordering by providing Name + WhatsApp number; sends order confirmation token to WhatsApp. |
| **C-AUTH-03** | **Saved Island Delivery Spots** | Ability to save multiple island drop-offs: e.g. "My Bungalow (Moonlight Resort #4)", "Main Pier Hammocks", "Diving School Boat Dock". |
| **C-AUTH-04** | **Language Support** | Essential dual-language toggle: English (for international tourists) and Local Language (Khmer/Thai/etc. for local residents). |

---

## 2. Discovery, Menus & Island Geo-Fencing (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **C-DISC-01** | **Island Zone Accessibility Check** | **Critical Island Constraint**: If Customer is on a beach with no road access to the restaurant (e.g. separated by impassable jungle or tidal rocks), system must display "Delivery not available by scooter to this beach" or offer boat delivery if applicable. |
| **C-DISC-02** | **Real-Time Store Status** | Display unambiguous status: "Open (25-35 min)", "Opening at 11:00 AM", "Kitchen Paused (Heavy Rain/Storm)". |
| **C-DISC-03** | **Minimum Order Value** | Enforce restaurant-specific minimum cart value (e.g., $5.00 minimum for beach delivery). |
| **C-DISC-04** | **Dietary & Allergen Tags** | Badges on dishes: Vegetarian, Vegan, Seafood Allergy, Gluten-Free, Halal, Spicy. |
| **C-DISC-05** | **Dish Modifiers & Add-ons** | Support single-choice (e.g. Spice Level: Mild/Hot) and multi-choice add-ons (e.g. Extra garlic sauce, Add prawns +$1.50). |

---

## 3. Island Drop-off & Landmark Intelligence (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **C-LOC-01** | **Bungalow / Room Structured Input** | Structured form fields: **Resort/Hotel Name** (searchable dropdown of island resorts) + **Bungalow/Room Number**. |
| **C-LOC-02** | **Physical Landmark Description** | Mandatory high-contrast notes field: *"Past the dive center, 3rd wooden bungalow on left, red hammock on porch"*. |
| **C-LOC-03** | **Interactive Beach Pin Drop** | Visual map pin dropper on high-contrast island map showing piers, beaches, and major trails. |
| **C-LOC-04** | **Bungalow Porch Photo (Optional)** | Customer can snap a photo of their bungalow entrance/porch so drivers can locate it easily in pitch darkness at night. |

---

## 4. Checkout, Payments & Invoicing (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **C-PAY-01** | **Cash on Delivery with Change Request** | Customer selects COD and explicitly declares change needed: "Need change for $20", "Need change for $50", or "Exact amount". Avoids driver arriving without change in the jungle. |
| **C-PAY-02** | **Instant Bank QR (KHQR / PromptPay)** | Dynamic QR generated on checkout with exact total. Customer pays via local banking app and can upload payment confirmation screenshot. |
| **C-PAY-03** | **Eco-Friendly Cutlery Opt-in** | Island sustainability toggle: "No plastic cutlery / napkins needed" (checked by default to reduce island waste). |
| **C-PAY-04** | **Courier Tipping** | Option to add a tip for the scooter driver ($0.50, $1.00, $2.00, Custom) to reward riders navigating rough trails or rain. |
| **C-PAY-05** | **Item Substitution Preference** | What to do if an ingredient runs out: "Call me via WhatsApp", "Replace with chef choice", or "Remove item and refund". |

---

## 5. Live Tracking, Notifications & Messaging (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **C-TRK-01** | **WhatsApp Notification Pipeline** | Since users often close mobile browser tabs on the beach, automated WhatsApp messages trigger at key milestones: (1) Order Confirmed, (2) Driver on the Way, (3) Driver Arriving at Bungalow. |
| **C-TRK-02** | **Web Push Notifications** | Native browser push notifications for status updates when app is in the background. |
| **C-TRK-03** | **Live Scooter Radar Map** | Visual progress indicator showing driver scooter moving along the island path from restaurant to customer pin. |
| **C-TRK-04** | **Direct Driver Contact** | High-visibility buttons on tracking screen: **"Chat on WhatsApp"** (pre-populated with Order ID) and **"Call Driver"**. |
| **C-TRK-05** | **Cancellation Rules** | Allowed free cancellation within 3 minutes or before restaurant clicks "Accept & Cook". Locked once cooking begins. |

---

## 6. Post-Delivery, Ratings & Customer Care (P1)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **C-POST-01** | **Dual Rating System** | Separate 1-5 star ratings for: (1) **Food Quality** (rates the restaurant) and (2) **Delivery Service** (rates the courier). |
| **C-POST-02** | **Issue Resolution / Help Center** | Quick resolution options: "Missing item", "Wrong dish delivered", "Spilled/damaged packaging", with photo upload and WhatsApp support link. |
| **C-POST-03** | **Re-Order in 1 Click** | View past order receipts and tap "Order Again" to instantly populate basket. |

---

## 7. Edge Cases & Resilience (P0)

- **Spotty 3G / Offline Reconnect**: If phone loses signal while tracking, cache active order state in `localStorage` and auto-poll every 10s upon signal recovery.
- **Nighttime Mode**: High-contrast UI mode so tourists walking along dark beach paths are not blinded.
- **Currency Display**: Dual display of USD and local currency (e.g. $12.50 / 50,000 KHR) standard in tourist island economies.