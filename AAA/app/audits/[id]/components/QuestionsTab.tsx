import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const mockQuestions = [
  {
    id: 1,
    clause: "145.A.30(e)",
    category: "Personnel",
    risk: "High",
    question:
      "How does the organisation ensure certifying staff maintain recent experience?",
    subPoints: [
      "Where in the MOE is this requirement documented?",
      "How is recent experience tracked and monitored?",
      "What actions are taken when staff fail to meet currency requirements?",
    ],
    asked: false,
    answered: false,
  },
  {
    id: 2,
    clause: "145.A.47(a)",
    category: "Production",
    risk: "High",
    question: "What is the organisation's production planning process?",
    subPoints: [
      "Where in the MOE is production planning described?",
      "How are resource allocations determined?",
      "How is production planning integrated with quality management?",
    ],
    asked: false,
    answered: false,
  },
  {
    id: 3,
    clause: "145.A.65(b)(2)",
    category: "Quality Management",
    risk: "Medium",
    question:
      "How is the safety and quality policy communicated throughout the organisation?",
    subPoints: [
      "Where in the MOE is this policy documented?",
      "How is staff awareness of the policy ensured?",
      "How frequently is the policy reviewed and updated?",
    ],
    asked: false,
    answered: false,
  },
  {
    id: 4,
    clause: "145.A.42(a)",
    category: "Tools & Equipment",
    risk: "Medium",
    question: "What procedures are in place for tool calibration and control?",
    subPoints: [
      "Where in the MOE are calibration procedures documented?",
      "How are tools identified and tracked?",
      "What happens when calibration is overdue?",
    ],
    asked: false,
    answered: false,
  },
];

interface QuestionsTabProps {
  isAnalyzed: boolean;
  isLoading?: boolean;
}

export function QuestionsTab({ isAnalyzed, isLoading }: QuestionsTabProps) {
  const [questions, setQuestions] = useState(mockQuestions);

  const toggleAsked = (id: number) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, asked: !q.asked } : q))
    );
  };

  const toggleAnswered = (id: number) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, answered: !q.answered } : q))
    );
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="flex gap-4 mb-6">
          <Skeleton className="h-10 w-[200px]" />
          <Skeleton className="h-10 w-[200px]" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="rounded-xl">
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Skeleton className="h-5 w-5" />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-5 w-24" />
                      <Skeleton className="h-5 w-20" />
                      <Skeleton className="h-5 w-16" />
                    </div>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
                <div className="ml-8 space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!isAnalyzed) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4 p-8 max-w-md">
          <div className="text-lg font-medium">No Analysis Yet</div>
          <p className="text-muted-foreground">
            Click the "Analyse" button on an uploaded document to generate audit
            questions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex gap-4">
        <Select defaultValue="all">
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            <SelectItem value="personnel">Personnel</SelectItem>
            <SelectItem value="production">Production</SelectItem>
            <SelectItem value="quality">Quality Management</SelectItem>
            <SelectItem value="tools">Tools & Equipment</SelectItem>
          </SelectContent>
        </Select>

        <Select defaultValue="all">
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by risk" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All risk levels</SelectItem>
            <SelectItem value="high">High risk only</SelectItem>
            <SelectItem value="medium">Medium risk only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {questions.map((question) => (
          <Card key={question.id} className="rounded-2xl">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm text-muted-foreground">
                      {question.clause}
                    </span>
                    <Badge variant="outline">{question.category}</Badge>
                    <Badge
                      className={
                        question.risk === "High"
                          ? "bg-red-100 text-red-800 hover:bg-red-100"
                          : "bg-amber-100 text-amber-800 hover:bg-amber-100"
                      }
                    >
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      {question.risk} risk
                    </Badge>
                  </div>
                  <h3 className="mb-3">{question.question}</h3>
                  <ul className="space-y-2 ml-4">
                    {question.subPoints.map((point, index) => (
                      <li
                        key={index}
                        className="text-sm text-muted-foreground list-disc"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col gap-3 ml-6">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`asked-${question.id}`}
                      checked={question.asked}
                      onCheckedChange={() => toggleAsked(question.id)}
                    />
                    <Label
                      htmlFor={`asked-${question.id}`}
                      className="text-sm cursor-pointer"
                    >
                      Asked
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`answered-${question.id}`}
                      checked={question.answered}
                      onCheckedChange={() => toggleAnswered(question.id)}
                    />
                    <Label
                      htmlFor={`answered-${question.id}`}
                      className="text-sm cursor-pointer"
                    >
                      Answered
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
