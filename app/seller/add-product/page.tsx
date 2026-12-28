"use client";
import { DashboardShell } from "@/components/dashboard";
import { ProductManager } from "@/components/manage";
export default function Page() { return <DashboardShell kind="seller" title="Add Product"><ProductManager /></DashboardShell>; }
