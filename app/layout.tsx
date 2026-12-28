import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
export const metadata: Metadata = { title: "YourStore — Shop Everything You Need", description: "Single-seller e-commerce store (brand name placeholder). Demo catalogue." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><StoreProvider>{children}</StoreProvider></body></html>;
}
