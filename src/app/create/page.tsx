import { Suspense } from "react";
import { Wizard } from "./Wizard";

export const metadata = { title: "Create an exchange · Wrapt" };

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#15241f]" />}>
      <Wizard />
    </Suspense>
  );
}
