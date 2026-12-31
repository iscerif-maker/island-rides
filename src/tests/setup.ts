import { GlobalRegistrator } from "@happy-dom/global-registrator";

// Gives the tests a browser-like world (window, localStorage), as Bun's docs describe.
GlobalRegistrator.register();
