"use client";
import { DashboardShell } from "@/components/dashboard";
import { OrdersManager } from "@/components/manage";
export default function Page() { return <DashboardShell kind="admin" title="Orders"><OrdersManager /></DashboardShell>; }
