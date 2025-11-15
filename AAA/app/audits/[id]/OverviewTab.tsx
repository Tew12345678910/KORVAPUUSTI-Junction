import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const coverageData = [
  { name: "Compliant", value: 156, color: "#86efac" },
  { name: "Partial", value: 28, color: "#fde047" },
  { name: "Missing", value: 12, color: "#fca5a5" },
  { name: "Inconclusive", value: 4, color: "#d1d5db" },
];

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

export function OverviewTab() {
  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-3 gap-6">
        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              MOE Coverage
            </div>
            <div className="text-3xl">78%</div>
            <div className="text-sm text-green-600 mt-1">Above average</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              Non-Conformities
            </div>
            <div className="text-3xl">12</div>
            <div className="text-sm text-red-600 mt-1">Require attention</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              AI Confidence Level
            </div>
            <div className="text-3xl">82%</div>
            <div className="text-sm text-muted-foreground mt-1">
              High confidence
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
                className="h-64"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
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
                </ResponsiveContainer>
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
