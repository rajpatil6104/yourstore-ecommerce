import type { Metadata } from "next";
export const metadata: Metadata = { title: "Seller Dashboard", description: "YourStore seller dashboard — products, orders and inventory." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
