"use client";

import { useAuth } from "@/lib/auth/auth-provider";
import { redirect } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Trash2, FileJson, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

interface Regulation {
  id: string;
  title: string;
  text: string;
  section?: string;
  version: string;
  source?: string;
  parsed?: any;
  analysis?: any;
  created_at: string;
  updated_at: string;
}

export default function RegulationsPage() {
  const { user, loading } = useAuth();
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [loadingRegulations, setLoadingRegulations] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      fetchRegulations();
    }
  }, [user]);

  const fetchRegulations = async () => {
    try {
      const response = await fetch("/api/regulations");
      if (response.ok) {
        const data = await response.json();
        setRegulations(data);
      }
    } catch (error) {
      console.error("Error fetching regulations:", error);
    } finally {
      setLoadingRegulations(false);
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".json")) {
      toast.error("Please upload a JSON file");
      return;
    }

    setUploading(true);

    try {
      const fileContent = await file.text();
      const jsonData = JSON.parse(fileContent);

      const response = await fetch("/api/regulations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jsonData),
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(`${result.count} regulation(s) uploaded successfully`);
        fetchRegulations();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to upload regulations");
      }
    } catch (error) {
      toast.error("Invalid JSON file or upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeleteAll = async () => {
    try {
      const response = await fetch("/api/regulations", {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("All regulations deleted successfully");
        setRegulations([]);
      } else {
        toast.error("Failed to delete regulations");
      }
    } catch (error) {
      toast.error("Failed to delete regulations");
    } finally {
      setShowDeleteDialog(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    redirect("/");
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-8 min-h-screen bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Regulations</h1>
              <p className="text-muted-foreground mt-2">
                Manage and upload regulation libraries
              </p>
            </div>
            <div className="flex gap-3">
              {regulations.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteDialog(true)}
                  className="gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete All
                </Button>
              )}
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="gap-2"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload JSON
                  </>
                )}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
                aria-label="Upload regulation JSON file"
              />
            </div>
          </div>

          {loadingRegulations ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : regulations.length === 0 ? (
            <Card className="rounded-2xl">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <FileJson className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  No regulations uploaded
                </h3>
                <p className="text-muted-foreground text-center mb-6">
                  Upload a JSON file containing regulations to get started
                </p>
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Upload JSON File
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Regulation Library</span>
                    <Badge variant="secondary">
                      {regulations.length} regulation(s)
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {regulations.map((regulation) => (
                      <div
                        key={regulation.id}
                        className="p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">{regulation.id}</h4>
                              <Badge variant="outline">
                                {regulation.version}
                              </Badge>
                              {regulation.section && (
                                <Badge variant="secondary">
                                  {regulation.section}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm font-medium mb-1">
                              {regulation.title}
                            </p>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {regulation.text}
                            </p>
                            {regulation.source && (
                              <p className="text-xs text-muted-foreground mt-2">
                                Source: {regulation.source}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete All Regulations?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete all{" "}
              {regulations.length} regulation(s) from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAll}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
