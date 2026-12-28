import type { Metadata } from "next";
export const metadata: Metadata = { title: "Admin", description: "YourStore admin panel." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
