import type { Metadata } from "next";
export const metadata: Metadata = { title: "My Account", description: "Your YourStore account — orders, wishlist and addresses." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
