import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, FileText, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function TestBench() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [regulationVersion, setRegulationVersion] = useState("");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
      setShowResults(false);
    }
  };

  const handleRunCheck = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowResults(true);
    }, 3000);
  };

  const gaps = [
    {
      clause: "145.A.30(e)",
      title: "Certifying staff - Recent experience",
      severity: "High",
      description:
        "No clear procedures for maintaining recent experience found",
    },
    {
      clause: "145.A.47(a)",
      title: "Production planning",
      severity: "High",
      description: "Production planning procedures are incomplete",
    },
    {
      clause: "145.A.65(b)(2)",
      title: "Safety and quality policy communication",
      severity: "Medium",
      description: "Policy communication procedures lack detail",
    },
  ];

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl">Test your MOE against Part-145</h1>
          <p className="text-muted-foreground">
            Upload your MOE manual to receive a compliance readiness score
            before official submission
          </p>
        </div>

        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Quick Compliance Check</CardTitle>
            <CardDescription>
              This tool provides an indicative assessment only. It does not
              replace official audit procedures.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <Label>MOE Manual (PDF)</Label>
              <div
                className="border-2 border-dashed rounded-xl p-12 text-center hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() =>
                  document.getElementById("test-file-upload")?.click()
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
                  placeholder="file input"
                  id="test-file-upload"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
            </div>

            {uploadedFile && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="regulation">Regulation version</Label>
                  <Select
                    value={regulationVersion}
                    onValueChange={setRegulationVersion}
                  >
                    <SelectTrigger id="regulation">
                      <SelectValue placeholder="Select regulation version" />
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

                <Button
                  onClick={handleRunCheck}
                  disabled={!regulationVersion || isAnalyzing}
                  className="w-full bg-[#0F172A] hover:bg-[#1E293B]"
                  size="lg"
                >
                  {isAnalyzing ? "Analyzing..." : "Run quick check"}
                </Button>

                {isAnalyzing && (
                  <div className="space-y-2">
                    <Progress value={66} className="w-full" />
                    <p className="text-sm text-center text-muted-foreground">
                      Analyzing your MOE manual...
                    </p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {showResults && (
          <>
            <Card className="rounded-3xl border-2">
              <CardContent className="pt-8">
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-100 mb-4">
                    <span className="text-3xl">73%</span>
                  </div>
                  <h2 className="text-2xl">Readiness Score</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Your MOE shows good overall compliance but has some gaps
                    that should be addressed before submission.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  Top 3 Gaps Identified
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {gaps.map((gap) => (
                  <div
                    key={gap.clause}
                    className="p-4 border rounded-xl space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span>{gap.clause}</span>
                        <Badge
                          className={
                            gap.severity === "High"
                              ? "bg-red-100 text-red-800 hover:bg-red-100"
                              : "bg-amber-100 text-amber-800 hover:bg-amber-100"
                          }
                        >
                          {gap.severity}
                        </Badge>
                      </div>
                    </div>
                    <h4>{gap.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {gap.description}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle>Detailed Clause Coverage</CardTitle>
                <CardDescription>
                  Full breakdown of compliance status for all relevant clauses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Clause ID</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Confidence</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>145.A.30(e)</TableCell>
                      <TableCell>
                        Certifying staff - Recent experience
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                          Missing
                        </Badge>
                      </TableCell>
                      <TableCell>89%</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>145.A.30(g)</TableCell>
                      <TableCell>Personnel training</TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                          Compliant
                        </Badge>
                      </TableCell>
                      <TableCell>94%</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>145.A.42(a)</TableCell>
                      <TableCell>Equipment and tooling</TableCell>
                      <TableCell>
                        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                          Partial
                        </Badge>
                      </TableCell>
                      <TableCell>76%</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>145.A.45(d)</TableCell>
                      <TableCell>Maintenance data</TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                          Compliant
                        </Badge>
                      </TableCell>
                      <TableCell>91%</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="rounded-2xl bg-muted/50 border-0">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">
                  <strong>Disclaimer:</strong> This tool provides an automated
                  assessment based on AI analysis and should not be considered
                  as an official compliance determination. The results are
                  indicative only and do not guarantee approval or replace the
                  official audit process conducted by the competent authority.
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
