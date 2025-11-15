"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Shield, Building2 } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { toast } from "sonner";

export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [selectedRole, setSelectedRole] = useState<
    "auditor" | "organisation" | null
  >(null);
  const { signIn, signUp } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedRole) {
      toast.error("Please select a role");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    // Warn about test domains
    const testDomains = [
      "test.com",
      "test.org",
      "example.com",
      "hi.com",
      "temp.com",
    ];
    const emailDomain = email.split("@")[1]?.toLowerCase();
    if (testDomains.includes(emailDomain)) {
      toast.error(
        "Please use a real email domain (e.g., @gmail.com, @outlook.com)"
      );
      return;
    }

    if (isSignUp && password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    try {
      if (isSignUp) {
        await signUp(email, password, selectedRole);
        toast.success(
          "Account created successfully! Please check your email to verify."
        );
      } else {
        await signIn(email, password);
        toast.success("Signed in successfully!");
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred");
    }
  };

  if (!selectedRole) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-8">
        <Card className="w-full max-w-md rounded-3xl border shadow-lg">
          <CardHeader className="text-center space-y-2 pb-8">
            <div className="flex justify-center mb-4">
              <Image
                src="/Traficom_logo.png"
                alt="Traficom"
                width={180}
                height={54}
                priority
              />
            </div>
            <CardTitle className="text-2xl">Part-145 Audit Copilot</CardTitle>
            <CardDescription className="text-base">
              AI-assisted MOE compliance checking
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => setSelectedRole("auditor")}
              className="w-full h-auto py-6 flex items-center justify-start gap-4 bg-[#0F172A] hover:bg-[#1E293B]"
              size="lg"
            >
              <Shield className="w-6 h-6" />
              <div className="text-left">
                <div className="text-base">Sign in as Traficom Auditor</div>
              </div>
            </Button>

            <Button
              onClick={() => setSelectedRole("organisation")}
              variant="outline"
              className="w-full h-auto py-6 flex items-center justify-start gap-4"
              size="lg"
            >
              <Building2 className="w-6 h-6" />
              <div className="text-left">
                <div className="text-base">
                  Sign in as Organisation (Test Bench)
                </div>
              </div>
            </Button>

            <p className="text-center text-sm text-muted-foreground mt-6">
              Demo mode – no real authority data.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-8">
      <Card className="w-full max-w-md rounded-3xl border shadow-lg">
        <CardHeader className="text-center space-y-2">
          <Button
            variant="ghost"
            onClick={() => setSelectedRole(null)}
            className="mb-2"
          >
            ← Back
          </Button>
          <CardTitle className="text-2xl">
            {isSignUp ? "Create Account" : "Sign In"}
          </CardTitle>
          <CardDescription>
            {selectedRole === "auditor" ? "Traficom Auditor" : "Organisation"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              {isSignUp ? "Sign Up" : "Sign In"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => setIsSignUp(!isSignUp)}
            >
              {isSignUp
                ? "Already have an account? Sign in"
                : "Don't have an account? Sign up"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
