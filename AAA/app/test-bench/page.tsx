"use client";

import { Sidebar } from "@/components/Sidebar";
import { TestBench } from "@/components/TestBench";
import { useAuth } from "@/lib/auth/auth-provider";
import { redirect } from "next/navigation";

export default function TestBenchPage() {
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
      <Sidebar activeScreen="test-bench" />

      <div className="flex-1 overflow-hidden">
        <TestBench />
      </div>
    </div>
  );
}
