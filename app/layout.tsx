import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-jb",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://solvix.vercel.app"),
  title: {
    default: "Solvix — AI Customer Support Operating System",
    template: "%s · Solvix",
  },
  description:
    "Answers your customers on web chat, email, WhatsApp and Messenger using your own help documents and order data — and hands over to a person the moment it is not sure.",
  icons: { icon: "/solvix-icon.png", apple: "/solvix-icon.png" },
  openGraph: {
    title: "Solvix — AI Customer Support Operating System",
    description:
      "Answers your customers on web chat, email, WhatsApp and Messenger — using your documents, not guesswork.",
    images: ["/solvix-wordmark.png"],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050a18",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
