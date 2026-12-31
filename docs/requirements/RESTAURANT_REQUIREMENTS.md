# 🍳 Island Panda — Restaurant / Vendor Production Requirements

**Target User**: Kitchen chefs, restaurant owners, beach bar managers, cashier staff.  
**Environment**: Kitchen tablet / smartphone mounted near cook station, hot/humid island atmosphere, wet/messy hands, loud background music and kitchen noise, spotty Wi-Fi, generator power cuts.

---

## 1. Kitchen Operations & Alerting (P0 - Life or Death in Kitchens)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **R-OPS-01** | **Continuous Looping Audio Siren** | Incoming order alert chime **must loop indefinitely** at max volume until acknowledged by staff. Single-beep chimes are missed 40% of the time in loud kitchens. |
| **R-OPS-02** | **Screen Wake Lock API** | Automatically prevent the tablet/phone screen from sleeping or locking using the HTML5 `WakeLock` API while on the kitchen dashboard. |
| **R-OPS-03** | **High-Contrast "Kitchen Ticket" Mode** | Giant, high-visibility typography and bold modifier tags (e.g. **NO SPICE**, **EXTRA SAUCE**, **ALLERGY: NO PEANUTS**) legible from 2 meters away across the cook line. |
| **R-OPS-04** | **Bluetooth Thermal Printer (ESC/POS)** | Ability to auto-print 58mm/80mm paper chits over Web Bluetooth to kitchen printers (cooks pin paper tickets on the kitchen wire). |
| **R-OPS-05** | **Offline Audio Chime Cache** | Audio alarm must be synthesized or locally cached via service worker so it rings even if the internet drops momentarily when an order lands. |

---

## 2. Order Management & Exceptions (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **R-ORD-01** | **Accept with Custom Prep Time** | Quick buttons: **15m**, **25m**, **35m**, or custom slider. Updates customer ETA immediately. |
| **R-ORD-02** | **Reject Order with Reason** | Option to decline with pre-filled reasons: *"Ingredient out of stock"*, *"Kitchen overloaded"*, *"Generator / power cut"*, *"Closing early"*. System triggers instant refund/cancellation alert. |
| **R-ORD-03** | **Prep Time Delay Extension** | One-tap **"+10 Min Delay"** button if food takes longer on the grill; sends polite alert to waiting driver and customer. |
| **R-ORD-04** | **"Food Packed & Ready for Driver"** | Moves ticket to dispatch queue and alerts nearby island scooter drivers to collect. |
| **R-ORD-05** | **Direct Customer WhatsApp Bridge** | Direct button to text/call the customer via WhatsApp if an ingredient needs substitution (e.g. *"We ran out of squid, can we make it with prawns?"*). |

---

## 3. Menu, Inventory & Modifier Engineering (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **R-MENU-01** | **1-Tap "Sold Out Today" Emergency Toggle** | Instant switch on every dish. When the morning catch sells out, the cook taps once to prevent unfulfillable orders. |
| **R-MENU-02** | **Daily Portion Count (Item Limits)** | Set exact portion availability (e.g. *"Only 6 lobsters available tonight"*). System auto-decrements on order placement and marks sold out at 0. |
| **R-MENU-03** | **Menu Dayparting / Scheduling** | Separate visibility by time: Breakfast (07:00–11:00), Lunch/Dinner (11:00–22:00), Late Night Drinks. Prevents customers ordering morning pancakes at 9 PM. |
| **R-MENU-04** | **Rich Nested Modifiers** | Support required choices (e.g. Meat: Beef/Pork/Tofu) and optional addons with differential pricing (e.g. Extra egg +$0.50, Extra rice +$1.00). |
| **R-MENU-05** | **Cloud CDN Photo Uploads** | Direct mobile upload with automatic WebP compression to Supabase Storage CDN (already implemented). |

---

## 4. Cash Flow & Financial Reconciliation (P0)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **R-FIN-01** | **Daily Cash vs. Digital Ledger** | Clear breakdown of: (1) Cash collected by drivers on restaurant behalf, (2) Bank QR digital payments, (3) Platform commission deducted. |
| **R-FIN-02** | **Courier Cash Handover Reconciliation** | Daily end-of-day tally: *"Driver Sophat owes restaurant $48.50 in cash collected from 4 deliveries"*. Driver settles cash with restaurant manager. |
| **R-FIN-03** | **Payout Statements & History** | Weekly / monthly exportable breakdown for restaurant bookkeeping. |

---

## 5. Store Availability & Island Controls (P0/P1)

| Requirement ID | Feature | Specification |
| :--- | :--- | :--- |
| **R-CTRL-01** | **"Busy Mode" (+15m Global Buffer)** | When a ferry lands and the dining room gets packed with 40 tourists, one tap adds a +15 min buffer to all incoming delivery orders. |
| **R-CTRL-02** | **Island Weather / Storm Pause** | Immediate pause toggle for sudden tropical downpours when mopeds cannot safely traverse beach trails. |
| **R-CTRL-03** | **Multi-Staff PIN Access** | Fast 4-digit PIN access for kitchen line cooks vs. owner settings (protects bank details from waitstaff). |