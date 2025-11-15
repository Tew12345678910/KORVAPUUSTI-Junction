"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { auditColumns, Audit } from "./columns";

interface AuditorDashboardProps {
  onNewAudit: () => void;
  onOpenAudit: (auditId: string) => void;
}

const mockAudits: Audit[] = [
  {
    id: "AUD-2024-001",
    organisation: "Nordic Aviation Services Oy",
    regulation: "Part-145 (2024)",
    moeVersion: "v2.3",
    status: "In Progress",
    updated: "2024-11-14",
  },
  {
    id: "AUD-2024-002",
    organisation: "Helsinki Aircraft Maintenance",
    regulation: "Part-145 (2024)",
    moeVersion: "v1.8",
    status: "Completed",
    updated: "2024-11-10",
  },
  {
    id: "AUD-2024-003",
    organisation: "Finnair Technical Services",
    regulation: "Part-145 (2024)",
    moeVersion: "v3.1",
    status: "In Progress",
    updated: "2024-11-13",
  },
  {
    id: "AUD-2024-004",
    organisation: "Turku Aerospace Solutions",
    regulation: "Part-145 (2024)",
    moeVersion: "v2.1",
    status: "In Progress",
    updated: "2024-11-12",
  },
  {
    id: "AUD-2024-005",
    organisation: "Scandinavian MRO Ltd",
    regulation: "Part-145 (2024)",
    moeVersion: "v1.5",
    status: "Completed",
    updated: "2024-11-09",
  },
  {
    id: "AUD-2024-006",
    organisation: "Baltic Aviation Center",
    regulation: "Part-145 (2024)",
    moeVersion: "v2.7",
    status: "In Progress",
    updated: "2024-11-11",
  },
  {
    id: "AUD-2024-007",
    organisation: "Nordic Helicopter Services",
    regulation: "Part-145 (2024)",
    moeVersion: "v1.9",
    status: "Completed",
    updated: "2024-11-08",
  },
  {
    id: "AUD-2024-008",
    organisation: "Arctic Aviation Maintenance",
    regulation: "Part-145 (2024)",
    moeVersion: "v3.0",
    status: "In Progress",
    updated: "2024-11-13",
  },
  {
    id: "AUD-2024-009",
    organisation: "Finnish Air Services",
    regulation: "Part-145 (2024)",
    moeVersion: "v2.4",
    status: "In Progress",
    updated: "2024-11-14",
  },
  {
    id: "AUD-2024-010",
    organisation: "Lapland Aircraft Repair",
    regulation: "Part-145 (2024)",
    moeVersion: "v1.6",
    status: "Completed",
    updated: "2024-11-07",
  },
  {
    id: "AUD-2024-011",
    organisation: "Gulf of Finland MRO",
    regulation: "Part-145 (2024)",
    moeVersion: "v2.2",
    status: "In Progress",
    updated: "2024-11-10",
  },
  {
    id: "AUD-2024-012",
    organisation: "Tampere Aviation Hub",
    regulation: "Part-145 (2024)",
    moeVersion: "v1.7",
    status: "Completed",
    updated: "2024-11-06",
  },
];

export function AuditorDashboard({
  onNewAudit,
  onOpenAudit,
}: AuditorDashboardProps) {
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
            <div className="text-3xl">2</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              Average MOE coverage
            </div>
            <div className="text-3xl">87%</div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">
              Last analysis
            </div>
            <div className="text-lg">Nov 14, 2024</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl">
        <CardContent className="p-6">
          <DataTable
            columns={auditColumns}
            data={mockAudits}
            pageSize={10}
            onRowClick={(audit) => onOpenAudit(audit.id)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
