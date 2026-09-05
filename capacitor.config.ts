import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Native Hülle für App Store und Play Store.
 *
 * Die App bleibt dieselbe Web-App: `dist` wird in die native Hülle gepackt und
 * läuft dort vollständig lokal — kein Server, keine Netzwerkabhängigkeit außer
 * der einmaligen Datenübernahme aus dem alten Konto.
 */
const config: CapacitorConfig = {
  appId: "de.arhythmus.app",
  appName: "Rhythmus",
  webDir: "dist",
  backgroundColor: "#faf3ec",
  ios: {
    contentInset: "always",
    backgroundColor: "#faf3ec",
  },
  android: {
    backgroundColor: "#faf3ec",
  },
};

export default config;
