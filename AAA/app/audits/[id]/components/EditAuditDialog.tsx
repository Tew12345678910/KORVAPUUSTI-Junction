"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";

interface RegulationSource {
  source: string;
  count: number;
}

interface EditAuditDialogProps {
  auditId: string;
  currentData?: {
    title: string;
    organization: string;
    audit_type: string;
    status: string;
  };
  onSuccess?: () => void;
}

export function EditAuditDialog({
  auditId,
  currentData,
  onSuccess,
}: EditAuditDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [regulationSources, setRegulationSources] = useState<
    RegulationSource[]
  >([]);
  const [loadingSources, setLoadingSources] = useState(false);
  const [formData, setFormData] = useState({
    title: currentData?.title || "",
    organization: currentData?.organization || "",
    audit_type: currentData?.audit_type || "",
    status: currentData?.status || "draft",
  });

  useEffect(() => {
    if (open) {
      fetchRegulationSources();
    }
  }, [open]);

  const fetchRegulationSources = async () => {
    setLoadingSources(true);
    try {
      const response = await fetch("/api/regulations/sources");
      if (!response.ok) {
        throw new Error("Failed to fetch regulation sources");
      }
      const sources = await response.json();
      setRegulationSources(sources);
    } catch (error) {
      console.error("Error fetching regulation sources:", error);
      toast.error("Failed to load regulation sources");
    } finally {
      setLoadingSources(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.organization || !formData.audit_type) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`/api/audits/${auditId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update audit");
      }

      toast.success("Audit updated successfully");
      setOpen(false);
      onSuccess?.();
    } catch (error) {
      console.error("Update error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update audit"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil className="w-4 h-4 mr-2" />
        Edit
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Audit</DialogTitle>
              <DialogDescription>
                Update the audit information. Click save when you're done.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Audit Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g., Annual Part-145 Compliance Audit"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="organization">Organization</Label>
                <Input
                  id="organization"
                  value={formData.organization}
                  onChange={(e) =>
                    setFormData({ ...formData, organization: e.target.value })
                  }
                  placeholder="e.g., Nordic Aviation Services Oy"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="audit_type">Regulation Set</Label>
                <Select
                  value={formData.audit_type}
                  onValueChange={(value) =>
                    setFormData({ ...formData, audit_type: value })
                  }
                  disabled={loadingSources}
                >
                  <SelectTrigger
                    id="audit_type"
                    className="w-full [&>span]:truncate [&>span]:block [&>span]:text-left"
                  >
                    <SelectValue
                      placeholder={
                        loadingSources ? "Loading..." : "Select regulation"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="max-w-[450px]">
                    {regulationSources.length === 0 && !loadingSources ? (
                      <SelectItem value="no-sources" disabled>
                        No regulations available
                      </SelectItem>
                    ) : (
                      regulationSources.map((source) => (
                        <SelectItem
                          key={source.source}
                          value={source.source}
                          className="max-w-full"
                        >
                          <span
                            className="truncate block"
                            title={`${source.source} (${source.count} clauses)`}
                          >
                            {source.source} ({source.count} clauses)
                          </span>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
