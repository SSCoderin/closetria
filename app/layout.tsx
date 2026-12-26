import type { Metadata } from "next";
import { Caveat, Geist_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: "italic",
  weight: "700",
});

export const metadata: Metadata = {
  title: "Closetria",
  description: "Find new looks in clothes you own.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Render for each request, so scripts carry that request's security nonce.
  await connection();

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${caveat.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
