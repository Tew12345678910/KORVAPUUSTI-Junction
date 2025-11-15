"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { auditColumns, Audit } from "./columns";
import { createClient } from "@/lib/supabase/client";

interface AuditorDashboardProps {
  onNewAudit: () => void;
  onOpenAudit: (auditId: string) => void;
}

export function AuditorDashboard({
  onNewAudit,
  onOpenAudit,
}: AuditorDashboardProps) {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    openAudits: 0,
    avgCoverage: 0,
    lastAnalysis: "",
  });

  useEffect(() => {
    fetchAudits();
  }, []);

  const fetchAudits = async () => {
    try {
      setLoading(true);
      setError(null);

      const supabase = createClient();

      // Check if user is authenticated
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        console.error("Authentication error:", authError);
        setError("Authentication error. Please log in.");
        setLoading(false);
        return;
      }

      if (!user) {
        console.error("No authenticated user");
        setError("Please log in to view audits.");
        setLoading(false);
        return;
      }

      console.log("Fetching audits for user:", user.id);

      // Fetch all audits
      const { data, error } = await supabase
        .from("audits")
        .select("*")
        .order("updated_at", { ascending: false });

      if (error) {
        console.error("Error fetching audits:", error);
        setError(`Failed to fetch audits: ${error.message}`);
        return;
      }

      console.log("Fetched audits:", data);
      console.log("Number of audits:", data?.length);

      if (data && data.length === 0) {
        console.warn("No audits found. This could mean:");
        console.warn("1. No audits exist in the database");
        console.warn(
          "2. Audits exist but have a different user_id than:",
          user.id
        );
        console.warn("3. RLS policies are blocking access");
      }

      if (data) {
        // Transform database data to match frontend Audit type
        const transformedAudits: Audit[] = data.map((audit: any) => ({
          id: audit.id,
          organisation: audit.organization_name || "N/A",
          regulation: audit.regulation_name || "N/A",
          moeVersion: audit.moe_version || "v1.0",
          status:
            audit.status === "in_progress"
              ? "In Progress"
              : audit.status === "completed"
              ? "Completed"
              : "Draft",
          updated: new Date(audit.updated_at).toISOString().split("T")[0],
        }));

        setAudits(transformedAudits);

        // Calculate stats
        const openCount = data.filter((a) => a.status === "in_progress").length;
        const avgCov = 0; // TODO: Add coverage calculation when data structure is updated
        const lastUpdate =
          data.length > 0
            ? new Date(data[0].updated_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "N/A";

        setStats({
          openAudits: openCount,
          avgCoverage: Math.round(avgCov),
          lastAnalysis: lastUpdate,
        });
      }
    } catch (error) {
      console.error("Unexpected error:", error);
      setError(
        `Unexpected error: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Audits</h1>
        <Button
          onClick={onNewAudit}
          className="bg-[#0F172A] hover:bg-[#1E293B]"
        >
          <Plus className="w-4 h-4 mr-2" />
          New audit
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              Open audits
            </div>
            <div className="text-3xl">{stats.openAudits}</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              Average MOE coverage
            </div>
            <div className="text-3xl">{stats.avgCoverage}%</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              Last analysis
            </div>
            <div className="text-lg">{stats.lastAnalysis}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl">
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center py-8">Loading audits...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              <p>{error}</p>
              <p className="text-sm mt-2 text-gray-500">
                Check browser console for details
              </p>
            </div>
          ) : audits.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No audits found. Create your first audit to get started.
            </div>
          ) : (
            <DataTable
              columns={auditColumns}
              data={audits}
              pageSize={10}
              onRowClick={(audit) => onOpenAudit(audit.id)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
