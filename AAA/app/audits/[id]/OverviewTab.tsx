"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { PieChart, Pie, Cell } from "recharts";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";

interface AuditData {
  id: string;
  title: string;
  organization_name: string;
  regulation_name: string;
  moe_version: string;
  status: string;
  total_clauses: number;
  compliant_clauses: number;
  partial_clauses: number;
  missing_clauses: number;
  inconclusive_clauses: number;
  coverage_percentage: number;
  ai_confidence_level: number;
}

export function OverviewTab() {
  const params = useParams();
  const auditId = params.id as string;
  const [auditData, setAuditData] = useState<AuditData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuditData();
  }, [auditId]);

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

  // TODO: Fetch top risks from database when available
  const topRisks = [
    {
      clause: "145.A.30(e)",
      title: "Certifying staff - Recent experience",
      severity: "High",
    },
    {
      clause: "145.A.47(a)",
      title: "Production planning",
      severity: "High",
    },
    {
      clause: "145.A.65(b)(2)",
      title: "Safety and quality policy",
      severity: "Medium",
    },
  ];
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

      <div className="grid grid-cols-2 gap-6">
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

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Top Risks
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {topRisks.map((risk) => (
              <div
                key={risk.clause}
                className="flex items-start justify-between p-4 bg-muted/50 rounded-lg"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span>{risk.clause}</span>
                    <Badge
                      variant="secondary"
                      className={
                        risk.severity === "High"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }
                    >
                      {risk.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{risk.title}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
