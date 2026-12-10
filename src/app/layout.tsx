import type { Metadata, Viewport } from "next";
import { Instrument_Serif } from "next/font/google";
import { LocaleProvider } from "@/lib/i18n";
import "./globals.css";

const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Memories — one film from everyone who loves them",
  description:
    "Open a room for a birthday, wedding or farewell, share one link, and premiere everyone's messages as a cinematic film.",
};

export const viewport: Viewport = { themeColor: "#14110D" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
