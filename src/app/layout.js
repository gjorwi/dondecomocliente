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

export default function RootLayout({ children }) {
  const comingSoon = process.env.COMING_SOON === "true";

  return (
    <html lang="es" className={`${figtree.variable} ${bricolage.variable}`}>
      <body>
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
