import type { Metadata } from "next";
export const metadata: Metadata = { title: "Sign In", description: "Sign in or create your YourStore account to track orders and manage your wishlist." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
