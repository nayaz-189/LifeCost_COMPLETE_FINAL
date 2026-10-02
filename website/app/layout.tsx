import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LifeCost — The Real Price of Ownership",
  description: "Compare the long-term ownership cost of products using purchase price, energy or fuel, maintenance, repairs, insurance, inflation and resale value.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
