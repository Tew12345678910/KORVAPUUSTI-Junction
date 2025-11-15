"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

export default function SetupPage() {
  const [status, setStatus] = useState<
    "idle" | "running" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [auditStatus, setAuditStatus] = useState<
    "idle" | "running" | "success" | "error"
  >("idle");
  const [auditMessage, setAuditMessage] = useState("");

  const runSchema = async () => {
    setStatus("running");
    setMessage("Executing database schema...");

    try {
      const response = await fetch("/api/setup-database", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage("Database setup completed successfully!");
      } else {
        setStatus("error");
        setMessage(data.error || "Failed to setup database");
      }
    } catch (error) {
      setStatus("error");
      setMessage("Network error: " + (error as Error).message);
    }
  };

  const seedAudits = async () => {
    setAuditStatus("running");
    setAuditMessage("Seeding audit data...");

    try {
      const response = await fetch("/api/seed-audits", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        setAuditStatus("success");
        setAuditMessage(
          `Successfully seeded ${data.audits} audits and ${data.clauses} audit clauses!`
        );
      } else {
        setAuditStatus("error");
        setAuditMessage(data.error || "Failed to seed audit data");
      }
    } catch (error) {
      setAuditStatus("error");
      setAuditMessage("Network error: " + (error as Error).message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Database Setup</CardTitle>
          <CardDescription>
            Initialize your Supabase database with the required tables and
            security policies
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold mb-2">What will be created:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>profiles table (user information)</li>
              <li>audits table (audit records)</li>
              <li>audit_clauses table (clause evaluations)</li>
              <li>audit_clause_findings table (detailed findings)</li>
              <li>clauses table (regulation clauses)</li>
              <li>organizations table (organization records)</li>
              <li>Row Level Security policies</li>
              <li>Auto-update triggers</li>
            </ul>
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="font-semibold mb-2">
                Step 1: Setup Database Schema
              </h3>
              {status === "idle" && (
                <Button onClick={runSchema} className="w-full" size="lg">
                  Setup Database Now
                </Button>
              )}

              {status === "running" && (
                <Button disabled className="w-full" size="lg">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Setting up database...
                </Button>
              )}

              {status === "success" && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    {message}
                  </AlertDescription>
                </Alert>
              )}

              {status === "error" && (
                <Alert className="bg-red-50 border-red-200">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {message}
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <div>
              <h3 className="font-semibold mb-2">
                Step 2: Seed Mock Audit Data
              </h3>
              {auditStatus === "idle" && (
                <Button
                  onClick={seedAudits}
                  className="w-full"
                  size="lg"
                  variant="outline"
                  disabled={status !== "success"}
                >
                  Seed Audit Data
                </Button>
              )}

              {auditStatus === "running" && (
                <Button disabled className="w-full" size="lg" variant="outline">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Seeding data...
                </Button>
              )}

              {auditStatus === "success" && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    {auditMessage}
                  </AlertDescription>
                </Alert>
              )}

              {auditStatus === "error" && (
                <Alert className="bg-red-50 border-red-200">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {auditMessage}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>

          {status === "success" && auditStatus === "success" && (
            <div className="space-y-2 pt-4">
              <Button asChild className="w-full">
                <a href="/audits">Go to Audits</a>
              </Button>
              <p className="text-sm text-center text-muted-foreground">
                Your database is ready with mock data!
              </p>
            </div>
          )}

          <div className="pt-4 border-t">
            <h4 className="font-semibold text-sm mb-2">
              Manual Setup (Alternative)
            </h4>
            <p className="text-sm text-muted-foreground mb-2">
              You can also manually run the schema in Supabase Dashboard:
            </p>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
              <li>Open Supabase Dashboard → SQL Editor</li>
              <li>
                Copy contents of{" "}
                <code className="bg-gray-100 px-1 rounded">
                  supabase-schema.sql
                </code>
              </li>
              <li>Paste and run in SQL Editor</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
