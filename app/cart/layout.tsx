import type { Metadata } from "next";
export const metadata: Metadata = { title: "Cart", description: "Your shopping cart on YourStore — review items, apply coupons and check delivery charges." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
