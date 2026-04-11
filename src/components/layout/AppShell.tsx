"use client";

import Header from "./Header";
import Footer from "./Footer";

interface AppShellProps {
  children: React.ReactNode;
  headerTitle?: string;
}

export default function AppShell({ children, headerTitle }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header title={headerTitle} />
      <main className="flex-1 bg-surface">{children}</main>
      <Footer />
    </div>
  );
}
