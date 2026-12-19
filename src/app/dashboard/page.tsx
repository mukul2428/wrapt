import { Suspense } from "react";
import { DashboardApp } from "./DashboardApp";

export const metadata = { title: "My events · Wrapt" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#15241f]" />}>
      <DashboardApp />
    </Suspense>
  );
}
