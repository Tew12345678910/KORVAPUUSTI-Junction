import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronDown, FileText } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface MOESection {
  id: string;
  title: string;
  children?: MOESection[];
  linkedClauses?: string[];
}

const moeStructure: MOESection[] = [
  {
    id: "1.0",
    title: "Organisation",
    children: [
      { id: "1.1", title: "General", linkedClauses: ["145.A.30(a)", "145.A.30(b)"] },
      { id: "1.2", title: "Management Personnel", linkedClauses: ["145.A.30(c)"] },
      { id: "1.3", title: "Facilities", linkedClauses: ["145.A.30(d)"] },
    ],
  },
  {
    id: "2.0",
    title: "Scope of Work",
    children: [
      { id: "2.1", title: "Aircraft Types", linkedClauses: ["145.A.70(a)"] },
      { id: "2.2", title: "Approval Ratings", linkedClauses: ["145.A.70(b)"] },
    ],
  },
  {
    id: "3.0",
    title: "Management System",
    children: [
      { id: "3.1", title: "Quality System", linkedClauses: ["145.A.65(a)"] },
      { id: "3.2", title: "Personnel Requirements", linkedClauses: ["145.A.30(e)", "145.A.35(a)"] },
      { id: "3.3", title: "Training Programs", linkedClauses: ["145.A.35(b)", "145.A.35(c)"] },
    ],
  },
  {
    id: "4.0",
    title: "Maintenance Procedures",
    children: [
      { id: "4.1", title: "Maintenance Data", linkedClauses: ["145.A.45(a)", "145.A.45(b)"] },
      { id: "4.2", title: "Production Planning", linkedClauses: ["145.A.47(a)"] },
      { id: "4.3", title: "Certification of Maintenance", linkedClauses: ["145.A.50(a)"] },
    ],
  },
  {
    id: "5.0",
    title: "Records",
    children: [
      { id: "5.1", title: "Record Retention", linkedClauses: ["145.A.55(a)", "145.A.55(b)"] },
      { id: "5.2", title: "Document Control", linkedClauses: ["145.A.55(c)"] },
    ],
  },
];

export function MOEStructureTab() {
  const [expandedSections, setExpandedSections] = useState<string[]>(["1.0"]);
  const [selectedSection, setSelectedSection] = useState<MOESection | null>(moeStructure[0].children![0]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const renderSection = (section: MOESection, level: number = 0) => {
    const isExpanded = expandedSections.includes(section.id);
    const hasChildren = section.children && section.children.length > 0;
    const isSelected = selectedSection?.id === section.id;

    return (
      <div key={section.id}>
        <div
          className={`flex items-center gap-2 py-2 px-3 rounded-lg cursor-pointer hover:bg-muted/50 ${
            isSelected ? "bg-muted" : ""
          }`}
          style={{ paddingLeft: `${level * 20 + 12}px` }}
          onClick={() => {
            if (hasChildren) {
              toggleSection(section.id);
            }
            setSelectedSection(section);
          }}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            )
          ) : (
            <div className="w-4" />
          )}
          <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <span className="text-sm">
            {section.id} {section.title}
          </span>
        </div>
        {hasChildren && isExpanded && (
          <div>
            {section.children!.map((child) => renderSection(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex">
      <div className="w-96 border-r bg-white">
        <div className="p-4 border-b">
          <h3>MOE Structure</h3>
        </div>
        <ScrollArea className="h-[calc(100vh-280px)]">
          <div className="p-4 space-y-1">
            {moeStructure.map((section) => renderSection(section))}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 bg-white">
        <ScrollArea className="h-full">
          <div className="p-8 space-y-6">
            {selectedSection ? (
              <>
                <div>
                  <h2 className="text-2xl mb-2">
                    {selectedSection.id} {selectedSection.title}
                  </h2>
                  {selectedSection.linkedClauses && selectedSection.linkedClauses.length > 0 && (
                    <div className="flex items-center gap-2 mt-3">
                      <span className="text-sm text-muted-foreground">Linked clauses:</span>
                      {selectedSection.linkedClauses.map((clause) => (
                        <Badge key={clause} variant="outline">
                          {clause}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <Card className="rounded-2xl">
                  <CardContent className="pt-6">
                    <h3 className="mb-4">Section Content</h3>
                    <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                      <p>
                        This section establishes the framework for {selectedSection.title.toLowerCase()} within the organisation. All procedures and processes must comply with the applicable requirements of Part-145 and associated AMC/GM material.
                      </p>
                      <p>
                        The organisation shall ensure that all personnel are familiar with the requirements contained in this section and that they are implemented effectively. Regular reviews shall be conducted to ensure continued compliance and effectiveness.
                      </p>
                      <p>
                        Any changes to procedures described in this section must be approved by the Quality Manager and notified to the competent authority as required by 145.A.70.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {selectedSection.linkedClauses && selectedSection.linkedClauses.length > 0 && (
                  <Card className="rounded-2xl">
                    <CardContent className="pt-6">
                      <h3 className="mb-4">Linked Regulation Clauses</h3>
                      <div className="space-y-3">
                        {selectedSection.linkedClauses.map((clause) => (
                          <div key={clause} className="p-4 bg-muted/50 rounded-lg">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="mb-1">{clause}</div>
                                <p className="text-sm text-muted-foreground">
                                  {clause.includes("30(e)")
                                    ? "Personnel - Recent experience requirements"
                                    : clause.includes("65")
                                    ? "Quality and safety policy"
                                    : "Related regulation requirement"}
                                </p>
                              </div>
                              <Button variant="outline" size="sm">
                                Open in clause view
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <div className="text-center text-muted-foreground py-12">
                Select a section from the tree to view details
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
