import { Suspense } from "react";
import { AdminApp } from "./AdminApp";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#15241f]" />}>
      <AdminApp />
    </Suspense>
  );
}
