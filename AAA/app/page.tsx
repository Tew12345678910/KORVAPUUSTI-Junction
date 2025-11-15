"use client";

import { useAuth } from "@/lib/auth/auth-provider";
import { LoginScreen } from "@/components/LoginScreen";
import { redirect } from "next/navigation";
import { useEffect } from "react";

export default function HomePage() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      // Redirect based on user role
      const role = user.user_metadata?.role;
      if (role === "auditor") {
        redirect("/audits");
      } else {
        redirect("/test-bench");
      }
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return <LoginScreen />;
}
