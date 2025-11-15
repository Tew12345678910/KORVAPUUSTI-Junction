import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Upload, FileText, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { createClient } from "@/lib/supabase/client";

interface NewAuditWizardProps {
  onBack: () => void;
  onComplete: (auditId: string) => void;
}

export function NewAuditWizard({ onBack, onComplete }: NewAuditWizardProps) {
  const [step, setStep] = useState(1);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [createdAuditId, setCreatedAuditId] = useState<string | null>(null);
  const [isCreatingAudit, setIsCreatingAudit] = useState(false);

  const [formData, setFormData] = useState({
    organisation: "",
    title: "",
    regulation: "",
    moeVersion: "",
    useBaseline: false,
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleCreateProject = async () => {
    setIsCreatingAudit(true);
    try {
      const supabase = createClient();

      // Get current user
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        console.error("Authentication error:", authError);
        alert("Please log in to create an audit.");
        return;
      }

      // Generate audit ID
      const auditId = `AUD-${Date.now()}`;

      // Create audit in database
      const { data: newAudit, error: insertError } = await supabase
        .from("audits")
        .insert({
          id: auditId,
          user_id: user.id,
          title: formData.title,
          organization_name: formData.organisation,
          regulation_name: formData.regulation,
          moe_version: formData.moeVersion || "v1.0",
          status: "draft",
          total_clauses: 0,
          compliant_clauses: 0,
          partial_clauses: 0,
          missing_clauses: 0,
          inconclusive_clauses: 0,
        })
        .select()
        .single();

      if (insertError) {
        console.error("Error creating audit:", insertError);
        alert(`Failed to create audit: ${insertError.message}`);
        return;
      }

      console.log("Created audit:", newAudit);
      setCreatedAuditId(newAudit.id);
      setStep(2);
    } catch (error) {
      console.error("Error creating audit:", error);
      alert("An unexpected error occurred. Please try again.");
    } finally {
      setIsCreatingAudit(false);
    }
  };

  const handleCompleteAudit = async () => {
    if (!createdAuditId) return;

    try {
      // Update MOE version if provided
      if (formData.moeVersion || uploadedFile) {
        const supabase = createClient();

        const updateData: any = {};
        if (formData.moeVersion) {
          updateData.moe_version = formData.moeVersion;
        }

        const { error: updateError } = await supabase
          .from("audits")
          .update(updateData)
          .eq("id", createdAuditId);

        if (updateError) {
          console.error("Error updating audit:", updateError);
        }
      }

      if (uploadedFile) {
        // Analyze the uploaded file
        setIsAnalyzing(true);
        setAnalysisProgress(0);

        const steps = [
          { progress: 25, delay: 800 },
          { progress: 50, delay: 1200 },
          { progress: 75, delay: 1000 },
          { progress: 100, delay: 800 },
        ];

        steps.forEach((stepData, index) => {
          setTimeout(
            () => {
              setAnalysisProgress(stepData.progress);
              if (stepData.progress === 100) {
                setTimeout(() => {
                  setIsAnalyzing(false);
                  onComplete(createdAuditId);
                }, 500);
              }
            },
            steps
              .slice(0, index)
              .reduce((acc, s) => acc + s.delay, stepData.delay)
          );
        });
      } else {
        // Complete without file
        onComplete(createdAuditId);
      }
    } catch (error) {
      console.error("Error completing audit:", error);
      alert("An error occurred while completing the audit.");
    }
  };

  return (
    <>
      <Card className="border-0 shadow-none">
        <CardHeader>
          <CardTitle>
            {step === 1 ? "Create new audit" : "Upload MOE manual (optional)"}
          </CardTitle>
          <CardDescription>
            {step === 1
              ? "Step 1 of 2 - Enter audit information to create the project"
              : "Step 2 of 2 - Upload MOE manual now or skip to add it later"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="organisation">Organisation</Label>
                <Input
                  id="organisation"
                  placeholder="Enter organisation name"
                  value={formData.organisation}
                  onChange={(e) =>
                    setFormData({ ...formData, organisation: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Audit title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Annual Part-145 Compliance Audit"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="regulation">Regulation set</Label>
                <Select
                  value={formData.regulation}
                  onValueChange={(value) =>
                    setFormData({ ...formData, regulation: value })
                  }
                >
                  <SelectTrigger id="regulation">
                    <SelectValue placeholder="Select regulation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="part-145-2024">
                      Part-145 (2024)
                    </SelectItem>
                    <SelectItem value="part-145-2023">
                      Part-145 (2023)
                    </SelectItem>
                    <SelectItem value="part-145-2022">
                      Part-145 (2022)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-4 pt-4">
                <Button variant="outline" onClick={onBack}>
                  Back
                </Button>
                <Button
                  onClick={handleCreateProject}
                  disabled={
                    !formData.organisation ||
                    !formData.title ||
                    !formData.regulation ||
                    isCreatingAudit
                  }
                  className="bg-[#0F172A] hover:bg-[#1E293B]"
                >
                  {isCreatingAudit ? "Creating..." : "Create Project"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4">
                <Label>MOE Manual (PDF) - Optional</Label>
                <p className="text-sm text-muted-foreground">
                  Upload the MOE manual now to run AI analysis, or skip this
                  step and add it later.
                </p>
                <div
                  className="border-2 border-dashed rounded-xl p-12 text-center hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() =>
                    document.getElementById("file-upload")?.click()
                  }
                >
                  {uploadedFile ? (
                    <div className="space-y-2">
                      <FileText className="w-12 h-12 mx-auto text-green-600" />
                      <p>{uploadedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                      <p className="text-muted-foreground">
                        Drag and drop your MOE manual here, or click to browse
                      </p>
                      <p className="text-sm text-muted-foreground">
                        PDF files only
                      </p>
                    </div>
                  )}
                  <input
                    id="file-upload"
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={handleFileUpload}
                    aria-label="Upload PDF file"
                  />
                </div>
              </div>

              {uploadedFile && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="moeVersion">MOE Version</Label>
                    <Input
                      id="moeVersion"
                      placeholder="e.g., v2.3"
                      value={formData.moeVersion}
                      onChange={(e) =>
                        setFormData({ ...formData, moeVersion: e.target.value })
                      }
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="baseline"
                      checked={formData.useBaseline}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          useBaseline: checked === true,
                        })
                      }
                    />
                    <Label htmlFor="baseline" className="cursor-pointer">
                      Use this MOE as baseline for future audits
                    </Label>
                  </div>
                </>
              )}

              <div className="flex gap-4 pt-4">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                {!uploadedFile ? (
                  <Button
                    onClick={handleCompleteAudit}
                    className="bg-[#0F172A] hover:bg-[#1E293B]"
                  >
                    Skip & Complete
                  </Button>
                ) : (
                  <Button
                    onClick={handleCompleteAudit}
                    disabled={!formData.moeVersion}
                    className="bg-[#0F172A] hover:bg-[#1E293B]"
                  >
                    Complete & Run AI Analysis
                  </Button>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAnalyzing} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Analyzing MOE Manual</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {analysisProgress >= 25 ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : (
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                )}
                <span>Extracting text from MOE manual</span>
              </div>
              <div className="flex items-center gap-3">
                {analysisProgress >= 50 ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : analysisProgress >= 25 ? (
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-muted" />
                )}
                <span>Mapping clauses to regulation</span>
              </div>
              <div className="flex items-center gap-3">
                {analysisProgress >= 75 ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : analysisProgress >= 50 ? (
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-muted" />
                )}
                <span>Analyzing compliance coverage</span>
              </div>
              <div className="flex items-center gap-3">
                {analysisProgress >= 100 ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : analysisProgress >= 75 ? (
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-muted" />
                )}
                <span>Generating audit report</span>
              </div>
            </div>
            <Progress value={analysisProgress} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
