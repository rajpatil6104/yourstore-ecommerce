import type { Metadata } from "next";
export const metadata: Metadata = { title: "Search", description: "Search products on YourStore across electronics, fashion, home essentials and more." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
