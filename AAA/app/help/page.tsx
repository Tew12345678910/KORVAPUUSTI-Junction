"use client";

import { Sidebar } from "@/components/Sidebar";
import { useAuth } from "@/lib/auth/auth-provider";
import { redirect } from "next/navigation";

export default function HelpPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) {
    redirect("/");
  }

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      <Sidebar activeScreen="help" />

      <div className="flex-1 overflow-hidden p-8">
        <h1 className="text-3xl mb-4">Help & Documentation</h1>
        <p className="text-muted-foreground">Help resources coming soon...</p>
      </div>
    </div>
  );
}
