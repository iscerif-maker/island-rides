# Island Rides

Book a tuk tuk on Koh Rong. A phone-first web app that can be added to the home screen.

## Run it

You need [Bun](https://bun.sh) 1.3 or newer.

```bash
bun install
```

```bash
bun run dev
```

Open http://localhost:5198. The port is fixed in `vite.config.ts`, because Google sign-in only allows the addresses listed in `firebase.json`. To try it on a phone on the same Wi-Fi, open the "Network" address it prints. In VS Code the same commands are tasks (Terminal, Run Task).

Other commands: `bun run typecheck`, `bun test`, `bun run build`.

## How it works

- **Start screen**: pick rider, driver or admin with a button. This is for development only; there are no accounts yet.
- **Rider**: search a place by name or tap the map for pickup and destination, see the fixed fare, book, follow the ride, rate it.
- **Driver**: go online, accept a request, start the trip, finish it. Can give a ride back or report a breakdown.
- **Admin**: seven tabs. Rides, Drivers, Council, Fares (the price table), Zones (tap the map, name it, set its radius), Places (tap the map, type the name, add) and Reports.
- **Council share**: 10% of every completed fare goes to the island's council. A driver sees what they owe, pays the council's KHQR in their own bank app, and picks the screenshot. The app reads the amount, reference and date from the screenshot on the phone itself (Tesseract.js plus fixed rules in `src/utils/receiptText.ts`; no server, no AI) and does not keep the picture. A driver whose share is still unpaid two days later is switched off until they pay. Staff see who has paid, who owes, each payment, and totals month by month in the Council tab, where they also set the share, the riel rate and the council's KHQR picture. The reading rules have only been tried on a made-up screenshot.
- **Offline and home screen**: the built app is saved on the phone when first opened and then opens with no connection; fonts and the screenshot reader are saved the first time they are used. The start screen has an "Add to home screen" button.
- **Payment**: none in the app. The rider pays the driver directly, in cash or with the driver's own KHQR.
- **Reports**: a rider or driver can report a problem with a ride. Staff read new reports in admin, deal with them by hand, and archive them. Archived reports are kept.
- **Long lists**: rides, places and reports show 20 at a time with a "Show more" button, the same shape as a database's "next page".

## Zones and prices

The island is split into village zones. A ride costs one fixed price inside a zone, and one fixed price between each pair of zones. Nothing is measured on the map's roads, and the app gives no directions.

**Change prices in the app: Admin, Fares.** It is a half table with one box for each pair of zones; a pair with an empty box cannot be booked. The starting prices in `src/data/fares.ts` are placeholders.

**Change zones in the app: Admin, Zones.** Add, move, rename, resize or remove a zone; removing one removes its prices too. A new zone has no prices until they are set in Fares. The starting zones in `src/data/zones.ts` are placeholders, apart from Sok San's 1.5 km.

A zone has one name, shown in every language. A ride keeps the zone names it was booked with.

A pin outside every zone cannot be booked yet.

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/router.tsx` | Every address in the app: `/`, `/rider`, `/rider/rides`, `/rider/rides/:rideId`, `/driver`, `/admin`, `/admin/drivers`, `/admin/council`, `/admin/fares`, `/admin/zones`, `/admin/places`, `/admin/reports` |
| `src/features/` | The screens, one folder per role |
| `src/components/` | Parts shared by screens: the map, the map-and-sheet layout, the ride summary |
| `src/managers/` | The rules, one file per subject: rides, drivers, riders, zones, fares, places, reports. Screens change data only through these, so a database can replace the browser storage without touching the screens |
| `src/stores/` | The data, saved in the browser with Zustand |
| `src/data/` | Starting zones, starting prices and the sample data |
| `src/i18n/locales/` | All text, one file per language: `en.json`, `km.json` |
| `src/tests/` | Tests for zones, fares, ride rules, places, reports and the admin's data |

## Languages

Every piece of text is in `src/i18n/locales/`. To add a language, copy `en.json`, translate it, and add it to the list in `src/i18n/index.ts`. A test checks that Khmer has every message English has.

The Khmer text was written by an AI and needs checking by a native speaker.

## Map

The app draws its own map of Koh Rong as an SVG (`src/components/RideMap.tsx`), so nothing is downloaded and it works with no connection. Dragging, pinching and zooming are D3's zoom behaviour. The drawing is in layers that the layers button shows or hides: zones, and one layer per kind of place (place, attraction, restaurant, bar). The coast outline (`src/data/kohRong.json`) is © OpenStreetMap contributors; `src/data/islandDrawing.ts` turns map coordinates into points on the drawing. The drawing has no roads or buildings.

## Google

Google sign-in runs through the Firebase project `qr-tour-booking` (`firebase.json`, `src/firebase.ts`). Always pass `--project qr-tour-booking` to the Firebase CLI. Signing in does not yet decide who is a rider, driver or admin, and the data is still kept on each phone.

## Publishing

`.github/workflows/pages.yml` type-checks, tests, builds and publishes the app to GitHub Pages on every push to `main`, following Vite's guide for GitHub Pages. The build is told the folder the site lives in (`--base`), and everything else follows it. GitHub Pages serves plain files, so the app's addresses sit after a `#` (`/#/rider`, `/#/admin/zones`), using React Router's hash router. The published site is public to anyone with its address.

## Home screen app

`public/logo.svg` is the one logo file. Icons and iPhone splash screens are generated from it at build time (`pwa-assets.config.ts`). The service worker and manifest come from `vite-plugin-pwa` (`vite.config.ts`).

Installing to the home screen and "Use my location" only work over HTTPS (or on `localhost`).

## Not real yet

- No server and no accounts: everything is saved in the browser of one phone, so a booking on one phone does not reach a driver on another phone.
- The people and past rides are made-up samples.
- A tuk tuk on the map is where its driver last tapped "Share my live location", or where their last ride ended.
