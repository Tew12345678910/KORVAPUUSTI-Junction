"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

export type Audit = {
  id: string;
  organisation: string;
  regulation: string;
  moeVersion: string;
  status: string;
  updated: string;
};

export const auditColumns: ColumnDef<Audit>[] = [
  {
    accessorKey: "id",
    header: "Audit ID",
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-muted-foreground" />
          {row.getValue("id")}
        </div>
      );
    },
  },
  {
    accessorKey: "organisation",
    header: "Organisation",
  },
  {
    accessorKey: "regulation",
    header: "Regulation",
  },
  {
    accessorKey: "moeVersion",
    header: "MOE Version",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return (
        <Badge
          variant={status === "Completed" ? "default" : "secondary"}
          className={
            status === "Completed"
              ? "bg-green-100 text-green-800 hover:bg-green-100"
              : "bg-amber-100 text-amber-800 hover:bg-amber-100"
          }
        >
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "updated",
    header: "Updated",
  },
];
