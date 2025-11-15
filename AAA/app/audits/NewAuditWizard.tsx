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

interface Organization {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export function NewAuditWizard({ onBack, onComplete }: NewAuditWizardProps) {
  const [step, setStep] = useState(1);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(true);

  const [formData, setFormData] = useState({
    organisation: "",
    title: "",
    regulation: "",
    moeVersion: "",
    useBaseline: false,
  });

  useEffect(() => {
    async function fetchOrganizations() {
      setIsLoadingOrgs(true);
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("organizations")
          .select("*")
          .order("name", { ascending: true });

        if (error) {
          console.error("Error fetching organizations:", error);
        } else if (data) {
          setOrganizations(data);
        }
      } catch (error) {
        console.error("Error fetching organizations:", error);
      } finally {
        setIsLoadingOrgs(false);
      }
    }

    fetchOrganizations();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleCreateAudit = () => {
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
              onComplete("AUD-2024-004");
            }, 500);
          }
        },
        steps.slice(0, index).reduce((acc, s) => acc + s.delay, stepData.delay)
      );
    });
  };

  return (
    <>
      <Card className="border-0 shadow-none">
        <CardHeader>
          <CardTitle>
            {step === 1 ? "Create new audit" : "Upload MOE manual"}
          </CardTitle>
          <CardDescription>
            {step === 1
              ? "Step 1 of 2 - Enter audit information"
              : "Step 2 of 2 - Upload the organisation's MOE manual"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="organisation">Organisation</Label>
                <Select
                  value={formData.organisation}
                  onValueChange={(value) =>
                    setFormData({ ...formData, organisation: value })
                  }
                  disabled={isLoadingOrgs}
                >
                  <SelectTrigger id="organisation">
                    <SelectValue
                      placeholder={
                        isLoadingOrgs
                          ? "Loading organizations..."
                          : "Select organisation"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {organizations.map((org) => (
                      <SelectItem key={org.id} value={org.code}>
                        {org.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                  onClick={() => setStep(2)}
                  disabled={
                    !formData.organisation ||
                    !formData.title ||
                    !formData.regulation
                  }
                  className="bg-[#0F172A] hover:bg-[#1E293B]"
                >
                  Next
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4">
                <Label>MOE Manual (PDF)</Label>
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
                <Button
                  onClick={handleCreateAudit}
                  disabled={!uploadedFile || !formData.moeVersion}
                  className="bg-[#0F172A] hover:bg-[#1E293B]"
                >
                  Create audit & run AI analysis
                </Button>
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
