import type { Metadata } from "next";
export const metadata: Metadata = { title: "Order Placed", description: "Your YourStore order has been placed successfully." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
