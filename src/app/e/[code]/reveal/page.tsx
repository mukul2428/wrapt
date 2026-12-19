import { Suspense } from "react";
import { RevealApp } from "./RevealApp";

export default function RevealPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#15241f]" />}>
      <RevealApp />
    </Suspense>
  );
}
