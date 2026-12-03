import localFont from "next/font/local";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
import { ClientAuthProvider } from "@/components/auth-provider";
import { GoogleConfigProvider } from "@/components/google-config-provider";
import { SavedProvider } from "@/components/saved-provider";
import { ComingSoon } from "@/components/coming-soon";

const figtree = localFont({
  src: [
    { path: "./fonts/Figtree_400Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/Figtree_600SemiBold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/Figtree_700Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-figtree",
  display: "swap",
});

const bricolage = localFont({
  src: [
    {
      path: "./fonts/BricolageGrotesque_800ExtraBold.ttf",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata = {
  title: "comidasTop · Clientes",
  description:
    "Encuentra platos y establecimientos de comida en Coro según su reputación.",
};

export const viewport = {
  themeColor: "#c9410f",
};

export const instant = false;

const API_URL = (process.env.API_URL || "http://localhost:4000/api").replace(
  /\/+$/,
  "",
);

// La pantalla "muy pronto" se controla desde el panel de administración.
// Si la API no responde, se conserva el valor de COMING_SOON como respaldo.
async function isComingSoonEnabled() {
  const fallback = process.env.COMING_SOON === "true";

  try {
    const response = await fetch(`${API_URL}/config`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return fallback;

    const payload = await response.json();
    const value = payload?.config?.comingSoonEnabled;
    return typeof value === "boolean" ? value : fallback;
  } catch {
    return fallback;
  }
}

export default async function RootLayout({ children }) {
  const comingSoon = await isComingSoonEnabled();

  return (
    <html lang="es" className={`${figtree.variable} ${bricolage.variable}`}>
      <body>
        <link rel="preconnect" href="https://media.comidastop.app" crossOrigin="" />
        <link rel="dns-prefetch" href="//media.comidastop.app" />
        {comingSoon ? (
          <ComingSoon />
        ) : (
          <GoogleConfigProvider clientId={process.env.GOOGLE_CLIENT_ID || ""}>
            <ClientAuthProvider>
              <SavedProvider>
                <AppShell>{children}</AppShell>
              </SavedProvider>
            </ClientAuthProvider>
          </GoogleConfigProvider>
        )}
      </body>
    </html>
  );
}
