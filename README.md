
# 🐼 Island Panda — Island Food Delivery MVP

A streamlined, essential-only food delivery platform built specifically for small island logistics. It captures the authentic Foodpanda design language (signature pink #D70F64, bottom sheets, progress steppers, item modifiers) while eliminating corporate enterprise bloat and addressing real island constraints.

---

## 🌴 Island-First Logistics Features

1. **Landmark & Bungalow-First Addressing**:
   - Traditional street numbers rarely exist on islands.
   - Customers provide detailed bungalow/resort notes (*"Bungalow #4 at Moonlight Resort, past the dive shop, red hammock on porch"*).
2. **Interactive Island Pin Drop**:
   - Customers drop their exact pin on the island map canvas (covering beaches, walking paths, and piers).
3. **Audio Kitchen Chime (Web Audio API)**:
   - Synthesizes a crisp, repeating two-tone doorbell chime when an order arrives so kitchen staff can hear it over cooking noise without relying on external media files.
4. **WhatsApp Communication Bridge**:
   - One-tap links directly from the driver and customer screens to open WhatsApp with pre-filled order context.
5. **Cash on Delivery (COD) & Instant QR Scan**:
   - Tailored for island payment realities: cash collected by scooter couriers or instant bank QR scans upon delivery.
6. **Multi-Role Realtime Switcher**:
   - Seamless top navigation bar to switch between **Customer**, **Restaurant Kitchen**, **Driver**, and **Admin** personas in real time, or test synchronized across multiple open browser tabs.

---

## 👥 The 3 Essential Portals

### 1. Customer Portal (Customer)
- **Restaurant Directory**: Browse island restaurants, cuisines, delivery time estimates (25-35 min), and delivery fees ($1.50).
- **Interactive Island Map**: View locations of all open restaurants and piers.
- **Restaurant Menu & Dish Customizer**: Foodpanda-style bottom modal sheet with modifiers (spice level, choice of protein, sides) and special instructions.
- **Basket & Island Checkout**: Drop delivery pin on beach map, input bungalow directions, select COD or Bank QR.
- **4-Step Live Order Tracker**:
  1. *Order Placed* (Sent to kitchen)
  2. *In the Kitchen* (Cooking with estimated prep timer)
  3. *Out for Delivery* (Scooter animated en route with driver card & WhatsApp link)
  4. *Delivered!*

### 2. Restaurant / Kitchen Portal (Kitchen)
- **Incoming Orders Alert**: Audible chime and high-contrast kitchen ticket.
- **Accept Order**: Quick prep-time selection (15 min, 20 min, 30 min).
- **Kitchen Display**: Mark **"Food is Ready for Driver Pickup"**.
- **Instant Stock Manager**: 1-tap toggles to mark any item (e.g. fresh catch or coconut) **In Stock** or **Sold Out Today**.

### 3. Driver / Courier Portal (Driver)
- **Courier Profile & Daily Earnings**: Shows deliveries completed today and cash earnings tally.
- **Available Delivery Pool**: First-come, first-served feed of ready orders with pickup restaurant, customer landmark, and payout amount.
- **2-Step Mission Execution**:
  - *Step 1*: Navigate to restaurant & check off dishes with kitchen -> tap **"Order Collected"**.
  - *Step 2*: Navigate to customer bungalow pin, view landmark directions, direct WhatsApp button, collect cash -> tap **"Confirm Delivered & Paid"**.

### 4. Admin Portal (Admin)
- Master ledger of all island orders, gross merchandise value, driver fleet statuses, and a 1-click test order generator.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide React, Vite 7.
- **Theme**: Foodpanda Pink (#D70F64), warm neutral background (#F7F7F7), rounded-2xl cards.
- **Audio**: Web Audio API oscillator synthesis for kitchen alerts.
- **Real-time Sync**: Multi-tab BroadcastChannel + WebSocket & REST Express server.
- **Zero Heavy External Frameworks**: 100% standalone, no dependencies on proprietary frameworks.

---

## 🚀 Running the App

You need [Bun](https://bun.sh) 1.3 (the version is pinned in `package.json`)
and Node.js 26 (see `.nvmrc`).

Install the packages:

```bash
bun install
```

Start the development server (Vite prints the address, normally
http://localhost:5173):

```bash
bun run dev
```

Check the types and run the tests:

```bash
bun run typecheck
```

```bash
bun test
```

Build for production (the result goes to `dist/`):

```bash
bun run build
```

Start the full server, which serves the built app and the live order
channel at http://localhost:3040:

```bash
bun run server
```

## ⚙️ Settings

Copy `.env.example` to `.env` and fill in your own Supabase project details.
Never commit `.env`. `supabase-setup.sql` creates the storage and tables the
app expects.

## 📄 More

The requirements and the list of what is still missing before real use are in
`docs/requirements/`.
