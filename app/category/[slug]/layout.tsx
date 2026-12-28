import type { Metadata } from "next";
export const metadata: Metadata = { title: "Category", description: "Browse this category on YourStore — prices in ₹, Cash on Delivery available." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
