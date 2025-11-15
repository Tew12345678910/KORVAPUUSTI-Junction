import { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Search } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";

const mockClauses = [
  {
    id: "145.A.30(e)",
    type: "IR",
    status: "Missing",
    confidence: "89%",
    linkedSections: "None",
    findings: 2,
  },
  {
    id: "145.A.30(g)",
    type: "IR",
    status: "Compliant",
    confidence: "94%",
    linkedSections: "3.2.1, 3.2.4",
    findings: 0,
  },
  {
    id: "145.A.42(a)",
    type: "AMC",
    status: "Partial",
    confidence: "76%",
    linkedSections: "4.1.2",
    findings: 1,
  },
  {
    id: "145.A.45(d)",
    type: "IR",
    status: "Compliant",
    confidence: "91%",
    linkedSections: "5.3.1, 5.3.2",
    findings: 0,
  },
  {
    id: "145.A.47(a)",
    type: "IR",
    status: "Missing",
    confidence: "87%",
    linkedSections: "None",
    findings: 3,
  },
];

export function ClauseCoverageTab() {
  const [selectedClause, setSelectedClause] = useState(mockClauses[0]);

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

  return (
    <div className="h-full flex">
      <div className="flex-1 border-r bg-white flex flex-col">
        <div className="p-4 border-b space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search clauses..." className="pl-9" />
          </div>
          <div className="flex gap-2">
            <Select defaultValue="all">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="compliant">Compliant</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="missing">Missing</SelectItem>
                <SelectItem value="inconclusive">Inconclusive</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="all">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="ir">IR</SelectItem>
                <SelectItem value="amc">AMC</SelectItem>
                <SelectItem value="gm">GM</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-white z-10">
              <TableRow>
                <TableHead>Clause ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>AI Confidence</TableHead>
                <TableHead>Linked MOE Sections</TableHead>
                <TableHead>Findings</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockClauses.map((clause) => (
                <TableRow
                  key={clause.id}
                  className={`cursor-pointer ${
                    selectedClause.id === clause.id ? "bg-muted/50" : ""
                  }`}
                  onClick={() => setSelectedClause(clause)}
                >
                  <TableCell>{clause.id}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{clause.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(clause.status)}>
                      {clause.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{clause.confidence}</TableCell>
                  <TableCell className="text-sm">{clause.linkedSections}</TableCell>
                  <TableCell>
                    {clause.findings > 0 && (
                      <Badge variant="destructive">{clause.findings}</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="w-[500px] bg-white">
        <ScrollArea className="h-full">
          <div className="p-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <h2 className="text-xl">{selectedClause.id}</h2>
                <Badge variant="outline">{selectedClause.type}</Badge>
                <Badge className={getStatusColor(selectedClause.status)}>
                  {selectedClause.status}
                </Badge>
              </div>
            </div>

            <Card className="rounded-xl">
              <CardContent className="pt-6">
                <h3 className="mb-3">Regulation Text</h3>
                <ScrollArea className="h-32">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedClause.id === "145.A.30(e)"
                      ? "The organisation shall ensure that certifying staff and support staff have an adequate understanding of the relevant aircraft or components to be maintained and the associated organisation procedures. In the case of certifying staff, the adequacy of understanding shall be such that the certifying staff can make a reasoned judgement as to the airworthiness or safe operating condition of the aircraft or component following maintenance."
                      : "The organisation shall establish procedures to ensure that relevant maintenance data and records are accessible for use when required and are retained in a manner that ensures protection from damage, alteration and theft. Electronic records shall be backed up and provisions shall be made for recovery of corrupt data."}
                  </p>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="rounded-xl">
              <CardContent className="pt-6">
                <h3 className="mb-3">MOE Matches</h3>
                {selectedClause.linkedSections === "None" ? (
                  <div className="text-sm text-muted-foreground p-4 bg-red-50 rounded-lg">
                    No matching sections found in MOE manual. This clause may not be adequately addressed.
                  </div>
                ) : (
                  <ScrollArea className="h-32">
                    <div className="space-y-3">
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-sm mb-1">Section 3.2.1</div>
                        <p className="text-sm text-muted-foreground">
                          "All certifying staff must complete initial and recurrent training programs..."
                        </p>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-sm mb-1">Section 3.2.4</div>
                        <p className="text-sm text-muted-foreground">
                          "Competency assessments are conducted annually to ensure..."
                        </p>
                      </div>
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-xl">
              <CardContent className="pt-6">
                <h3 className="mb-3">AI Assessment</h3>
                <ul className="space-y-2 text-sm list-disc list-inside text-muted-foreground">
                  {selectedClause.status === "Missing" ? (
                    <>
                      <li>No explicit reference to recent experience requirements found</li>
                      <li>Training procedures exist but lack specificity on currency</li>
                      <li>Recommend adding detailed procedures for maintaining recent experience</li>
                    </>
                  ) : (
                    <>
                      <li>Adequate coverage of training requirements</li>
                      <li>Procedures align with regulation requirements</li>
                      <li>Documentation meets compliance standards</li>
                    </>
                  )}
                </ul>
              </CardContent>
            </Card>

            <div className="space-y-4 pt-4 border-t">
              <h3>Auditor Actions</h3>
              
              <div className="space-y-2">
                <Label htmlFor="severity">Severity</Label>
                <Select defaultValue="medium">
                  <SelectTrigger id="severity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment">Auditor Comment</Label>
                <Textarea
                  id="comment"
                  placeholder="Add your comments here..."
                  rows={4}
                />
              </div>

              <Button className="w-full bg-[#0F172A] hover:bg-[#1E293B]">
                Save Assessment
              </Button>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
