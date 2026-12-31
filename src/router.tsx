import { createHashRouter, Navigate } from "react-router";
import { AppLayout } from "./components/AppLayout";
import { AboutPage } from "./features/about/AboutPage";
import { JoinPage } from "./features/driver/JoinPage";
import { CouncilPage } from "./features/admin/CouncilPage";
import { DriversPage } from "./features/admin/DriversPage";
import { FaresPage } from "./features/admin/FaresPage";
import { PlacesPage } from "./features/admin/PlacesPage";
import { ReportsPage } from "./features/admin/ReportsPage";
import { RidesPage } from "./features/admin/RidesPage";
import { ZonesPage } from "./features/admin/ZonesPage";
import { DriverPage } from "./features/driver/DriverPage";
import { BookRidePage } from "./features/rider/BookRidePage";
import { MyRidesPage } from "./features/rider/MyRidesPage";
import { RideTrackerPage } from "./features/rider/RideTrackerPage";
import { SignInPage } from "./features/signIn/SignInPage";

/**
 * Every address in the app. Each role has its own branch, and its layout sends other roles away.
 *
 * The addresses sit after a `#` (React Router's hash router), because GitHub Pages serves plain
 * files and cannot send every address to the app.
 */
export const router = createHashRouter([
  { path: "/", element: <SignInPage /> },
  { path: "/about", element: <AboutPage /> },
  { path: "/join/:token", element: <JoinPage /> },
  {
    path: "/rider",
    element: <AppLayout role="rider" />,
    children: [
      { index: true, element: <BookRidePage /> },
      { path: "rides", element: <MyRidesPage /> },
      { path: "rides/:rideId", element: <RideTrackerPage /> }
    ]
  },
  { path: "/driver", element: <AppLayout role="driver" />, children: [{ index: true, element: <DriverPage /> }] },
  {
    path: "/admin",
    element: <AppLayout role="admin" />,
    children: [
      { index: true, element: <RidesPage /> },
      { path: "drivers", element: <DriversPage /> },
      { path: "council", element: <CouncilPage /> },
      { path: "fares", element: <FaresPage /> },
      { path: "zones", element: <ZonesPage /> },
      { path: "places", element: <PlacesPage /> },
      { path: "reports", element: <ReportsPage /> }
    ]
  },
  { path: "*", element: <Navigate to="/" replace /> }
]);
