import type { Metadata } from "next";
export const metadata: Metadata = { title: "Product", description: "View product details, price and delivery options on YourStore." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
