import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Page Not Found", description: "This page could not be found on YourStore." };
import { Shell } from "@/components/ui";
export default function NotFound() {
  return (
    <Shell>
      <div className="mx-auto mt-10 max-w-[560px] rounded-3xl border border-line bg-white p-8 text-center shadow-sm md:p-12">
        <p className="text-6xl font-extrabold text-primary">404</p>
        <h1 className="mt-3 text-2xl font-extrabold">Page not found</h1>
        <p className="mt-2 text-muted">The page you are looking for doesn&apos;t exist or may have moved.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="rounded-lg bg-accent px-6 py-3 font-bold text-ink">← Back to Home</Link>
          <Link href="/search?q=" className="rounded-lg bg-primary px-6 py-3 font-bold text-white">Browse Products</Link>
        </div>
      </div>
    </Shell>
  );
}
