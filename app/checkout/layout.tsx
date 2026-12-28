import type { Metadata } from "next";
export const metadata: Metadata = { title: "Checkout", description: "Checkout on YourStore — delivery address and Cash on Delivery payment." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
