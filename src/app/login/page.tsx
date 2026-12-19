import { Suspense } from "react";
import { LoginApp } from "./LoginApp";

export const metadata = { title: "Organizer sign in · Wrapt" };

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#15241f]" />}>
      <LoginApp />
    </Suspense>
  );
}
