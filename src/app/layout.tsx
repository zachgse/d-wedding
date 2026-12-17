import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Cormorant_Garamond, Figtree } from "next/font/google";
import { accentInk } from "@/lib/contrast";
import { clientEnv } from "@/lib/env.client";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: clientEnv.NEXT_PUBLIC_COUPLE_NAMES,
    template: `%s · ${clientEnv.NEXT_PUBLIC_COUPLE_NAMES}`,
  },
  description: `Share and enjoy photos from ${clientEnv.NEXT_PUBLIC_COUPLE_NAMES}'s wedding.`,
};

const brand = {
  "--event-accent": clientEnv.NEXT_PUBLIC_ACCENT_COLOR,
  "--event-accent-ink": accentInk(clientEnv.NEXT_PUBLIC_ACCENT_COLOR),
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${cormorant.variable} h-full antialiased`}
      style={brand}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
