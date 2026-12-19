import { Suspense } from "react";
import { EventApp } from "./EventApp";

export default function EventPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#15241f]" />}>
      <EventApp />
    </Suspense>
  );
}
