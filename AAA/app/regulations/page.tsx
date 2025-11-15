"use client";

import { useAuth } from "@/lib/auth/auth-provider";
import { redirect } from "next/navigation";

export default function RegulationsPage() {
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
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-8 min-h-screen bg-[#F8FAFC]">
        <h1 className="text-3xl mb-4">Regulations</h1>
        <p className="text-muted-foreground">
          Regulation library coming soon...
        </p>
      </div>
    </div>
  );
}
