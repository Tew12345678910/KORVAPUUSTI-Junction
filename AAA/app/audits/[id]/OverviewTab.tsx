"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { PieChart, Pie, Cell } from "recharts";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

interface AuditData {
  id: string;
  title: string;
  organization_name: string;
  regulation_name: string;
  status: string;
  total_clauses: number;
  compliant_clauses: number;
  partial_clauses: number;
  missing_clauses: number;
  inconclusive_clauses: number;
  coverage_percentage: number;
  ai_confidence_level: number;
}

interface OverviewTabProps {
  isAnalyzed: boolean;
  isLoading?: boolean;
}

export function OverviewTab({ isAnalyzed, isLoading }: OverviewTabProps) {
  const params = useParams();
  const auditId = params.id as string;
  const [auditData, setAuditData] = useState<AuditData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuditData();
  }, [auditId, isAnalyzed]);

  const fetchAuditData = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("audits")
        .select("*")
        .eq("id", auditId)
        .single();

      if (error) {
        console.error("Error fetching audit:", error);
        return;
      }

      setAuditData(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div>Loading...</div>
      </div>
    );
  }

  if (!auditData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div>Audit not found</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="rounded-2xl">
              <CardContent className="pt-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="rounded-2xl">
          <CardHeader>
            <Skeleton className="h-6 w-40" />
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <Skeleton className="h-64 w-64 rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-4 m-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-4 w-32" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAnalyzed || auditData.total_clauses === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4 p-8 max-w-md">
          <div className="text-lg font-medium">No Analysis Yet</div>
          <p className="text-muted-foreground">
            Click the "Analyse" button on an uploaded document to generate the
            audit overview.
          </p>
        </div>
      </div>
    );
  }

  const coverageData = [
    {
      name: "Compliant",
      value: auditData.compliant_clauses || 0,
      color: "#86efac",
    },
    {
      name: "Partial",
      value: auditData.partial_clauses || 0,
      color: "#fde047",
    },
    {
      name: "Missing",
      value: auditData.missing_clauses || 0,
      color: "#fca5a5",
    },
    {
      name: "Inconclusive",
      value: auditData.inconclusive_clauses || 0,
      color: "#d1d5db",
    },
  ];

  const totalClauses = auditData.total_clauses || 0;
  const coveragePercentage =
    totalClauses > 0
      ? Math.round(((auditData.compliant_clauses || 0) / totalClauses) * 100)
      : 0;
  const aiConfidence = auditData.ai_confidence_level || 0;

  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-3 gap-6">
        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              MOE Coverage
            </div>
            <div className="text-3xl">{coveragePercentage}%</div>
            <div className="text-sm text-green-600 mt-1">
              {coveragePercentage >= 70
                ? "Above average"
                : coveragePercentage >= 50
                ? "Average"
                : "Below average"}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              Non-Conformities
            </div>
            <div className="text-3xl">{auditData.missing_clauses || 0}</div>
            <div className="text-sm text-red-600 mt-1">
              {(auditData.missing_clauses || 0) > 0
                ? "Require attention"
                : "None found"}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              AI Confidence Level
            </div>
            <div className="text-3xl">{Math.round(aiConfidence)}%</div>
            <div className="text-sm text-muted-foreground mt-1">
              {aiConfidence >= 80
                ? "High confidence"
                : aiConfidence >= 60
                ? "Medium confidence"
                : "Low confidence"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Coverage Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full flex justify-center">
            <ChartContainer
              config={{
                compliant: {
                  label: "Compliant",
                  color: "#86efac",
                },
                partial: {
                  label: "Partial",
                  color: "#fde047",
                },
                missing: {
                  label: "Missing",
                  color: "#fca5a5",
                },
                inconclusive: {
                  label: "Inconclusive",
                  color: "#d1d5db",
                },
              }}
              className="h-64 w-full"
            >
              <PieChart width={455} height={256}>
                <Pie
                  data={coverageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {coverageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 m-4">
            {coverageData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm">
                  {item.name}: {item.value}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
