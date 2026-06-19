"use client";

import LoginGate from "./login-gate";
import AppNav from "./app-nav";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LoginGate>
      <AppNav />
      {children}
    </LoginGate>
  );
}
