import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
export const metadata: Metadata = {
  title: { default: "YourStore — Shop Everything You Need", template: "%s | YourStore" },
  description: "YourStore — single-seller online store for electronics, fashion, home essentials and more. Cash on Delivery available across India. Demo catalogue while the store is being set up.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><StoreProvider>{children}</StoreProvider></body></html>;
}
