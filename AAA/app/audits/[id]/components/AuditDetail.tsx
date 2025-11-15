import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download } from "lucide-react";
import { OverviewTab } from "../OverviewTab";
import { ClauseCoverageTab } from "./ClauseCoverageTab";
import { QuestionsTab } from "./QuestionsTab";
import { MOEStructureTab } from "./MOEStructureTab";
import { ReviewTab } from "./ReviewTab";

interface AuditDetailProps {
  auditId: string;
}

export function AuditDetail({ auditId }: AuditDetailProps) {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="h-screen flex flex-col">
      <div className="border-b bg-white p-6 space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl">Annual Part-145 Compliance Audit</h1>
            <p className="text-muted-foreground">Nordic Aviation Services Oy</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-sm text-muted-foreground">MOE v2.3</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-sm text-muted-foreground">
                Part-145 (2024)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
              In Progress
            </Badge>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export summary
            </Button>
          </div>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex-1 flex flex-col"
      >
        <div className="border-b bg-white px-6">
          <TabsList className="bg-transparent h-12">
            <TabsTrigger
              value="overview"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="coverage"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              Clause coverage
            </TabsTrigger>
            <TabsTrigger
              value="questions"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              Questions
            </TabsTrigger>
            <TabsTrigger
              value="structure"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              MOE structure
            </TabsTrigger>
            <TabsTrigger
              value="review"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              Review
            </TabsTrigger>
            <TabsTrigger
              value="notes"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              Notes
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-auto bg-[#F8FAFC]">
          <TabsContent value="overview" className="m-0 h-full">
            <OverviewTab />
          </TabsContent>
          <TabsContent value="coverage" className="m-0 h-full">
            <ClauseCoverageTab />
          </TabsContent>
          <TabsContent value="questions" className="m-0 h-full">
            <QuestionsTab />
          </TabsContent>
          <TabsContent value="structure" className="m-0 h-full">
            <MOEStructureTab />
          </TabsContent>
          <TabsContent value="review" className="m-0 h-full">
            <ReviewTab auditId={auditId} />
          </TabsContent>
          <TabsContent value="notes" className="m-0 h-full p-8">
            <div className="text-center text-muted-foreground">
              Notes coming soon
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
