import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Plus, MoreHorizontal, FileText } from "lucide-react";
import { Badge } from "./ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

interface AuditorDashboardProps {
  onNewAudit: () => void;
  onOpenAudit: (auditId: string) => void;
}

const mockAudits = [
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
];

export function AuditorDashboard({ onNewAudit, onOpenAudit }: AuditorDashboardProps) {
  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Audits</h1>
        <Button onClick={onNewAudit} className="bg-[#0F172A] hover:bg-[#1E293B]">
          <Plus className="w-4 h-4 mr-2" />
          New audit
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">Open audits</div>
            <div className="text-3xl">2</div>
          </CardContent>
        </Card>
        
        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">Average MOE coverage</div>
            <div className="text-3xl">87%</div>
          </CardContent>
        </Card>
        
        <Card className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-2">Last analysis</div>
            <div className="text-lg">Nov 14, 2024</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Audit ID</TableHead>
                <TableHead>Organisation</TableHead>
                <TableHead>Regulation</TableHead>
                <TableHead>MOE Version</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockAudits.map((audit) => (
                <TableRow 
                  key={audit.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => onOpenAudit(audit.id)}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      {audit.id}
                    </div>
                  </TableCell>
                  <TableCell>{audit.organisation}</TableCell>
                  <TableCell>{audit.regulation}</TableCell>
                  <TableCell>{audit.moeVersion}</TableCell>
                  <TableCell>
                    <Badge
                      variant={audit.status === "Completed" ? "default" : "secondary"}
                      className={
                        audit.status === "Completed"
                          ? "bg-green-100 text-green-800 hover:bg-green-100"
                          : ""
                      }
                    >
                      {audit.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{audit.updated}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
