import type { Metadata, Viewport } from "next";
import { Noto_Sans_Telugu, Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const telugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["400", "600", "700"],
  variable: "--font-telugu",
});

export const metadata: Metadata = {
  title: { default: "La Gym", template: "%s · La Gym" },
  description: "La Gym, beside Extramart and Gopal Reddy Statue. Workouts on the real machines, a coach, PhonePe plans, and Sharvai Kitchen.",
  applicationName: "La Gym",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "La Gym", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch.png" },
};

export const viewport: Viewport = {
  themeColor: "#0b0a08",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${outfit.variable} ${telugu.variable} antialiased`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-3 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
