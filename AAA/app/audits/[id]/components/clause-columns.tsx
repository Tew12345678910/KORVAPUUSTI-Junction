"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

export type Clause = {
  id: string;
  type: string;
  status: string;
  confidence: string;
  linkedSections: string;
  findings: number;
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "Compliant":
      return "bg-green-100 text-green-800 hover:bg-green-100";
    case "Partial":
      return "bg-amber-100 text-amber-800 hover:bg-amber-100";
    case "Missing":
      return "bg-red-100 text-red-800 hover:bg-red-100";
    default:
      return "bg-gray-100 text-gray-800 hover:bg-gray-100";
  }
};

const getTypeColor = (type: string) => {
  switch (type) {
    case "IR":
      return "bg-blue-100 text-blue-800 hover:bg-blue-100";
    case "AMC":
      return "bg-purple-100 text-purple-800 hover:bg-purple-100";
    default:
      return "bg-gray-100 text-gray-800 hover:bg-gray-100";
  }
};

export const clauseColumns: ColumnDef<Clause>[] = [
  {
    accessorKey: "id",
    header: "Clause ID",
    cell: ({ row }) => {
      return <div className="font-medium">{row.getValue("id")}</div>;
    },
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
      const type = row.getValue("type") as string;
      return <Badge className={getTypeColor(type)}>{type}</Badge>;
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return <Badge className={getStatusColor(status)}>{status}</Badge>;
    },
  },
  {
    accessorKey: "confidence",
    header: "Confidence",
    cell: ({ row }) => {
      return <div className="text-sm">{row.getValue("confidence")}</div>;
    },
  },
  {
    accessorKey: "linkedSections",
    header: "Linked Sections",
    cell: ({ row }) => {
      const sections = row.getValue("linkedSections") as string;
      return (
        <div className="text-sm text-muted-foreground">
          {sections === "None" ? (
            <span className="italic">None</span>
          ) : (
            sections
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "findings",
    header: "Findings",
    cell: ({ row }) => {
      const findings = row.getValue("findings") as number;
      return (
        <div
          className={`text-sm font-medium ${
            findings > 0 ? "text-red-600" : "text-green-600"
          }`}
        >
          {findings}
        </div>
      );
    },
  },
];
