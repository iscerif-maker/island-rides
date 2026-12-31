import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// Written by the Firebase tool (`firebase apps:sdkconfig`). These values identify the app to
// Firebase and are public by design; access is controlled by sign-in and the database rules.
import config from "./firebase-config.json";

/** The app's connection to its Firebase project. */
export const firebaseApp = initializeApp(config);
export const auth = getAuth(firebaseApp);
