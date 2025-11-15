"use client";

import React, { useRef, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, AlertTriangle, Info, ExternalLink } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface RegulationReference {
  regulationId: string;
  title: string;
  clause: string;
  description: string;
  link?: string;
}

interface ErrorData {
  errorId: string;
  title: string;
  description: string;
  severity: "critical" | "warning" | "info";
  regulations: RegulationReference[];
  highlightIds: string[];
}

interface AuditErrorPanelProps {
  errors: ErrorData[];
  onViewInDocument: (highlightIds: string[]) => void;
  highlightedErrorId?: string;
}

const severityConfig = {
  critical: {
    icon: AlertCircle,
    color: "bg-red-500",
    textColor: "text-red-700",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    badge: "destructive",
  },
  warning: {
    icon: AlertTriangle,
    color: "bg-yellow-500",
    textColor: "text-yellow-700",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    badge: "default",
  },
  info: {
    icon: Info,
    color: "bg-blue-500",
    textColor: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    badge: "secondary",
  },
};

export default function AuditErrorPanel({
  errors,
  onViewInDocument,
  highlightedErrorId,
}: AuditErrorPanelProps) {
  const errorRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Scroll to highlighted error when it changes
  useEffect(() => {
    if (highlightedErrorId) {
      const errorElement = errorRefs.current.get(highlightedErrorId);
      if (errorElement) {
        errorElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  }, [highlightedErrorId]);

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-4">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">Audit Findings</h2>
          <p className="text-muted-foreground">
            {errors.length} issue{errors.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {errors.map((error, index) => {
          const config = severityConfig[error.severity];
          const Icon = config.icon;
          const isHighlighted = highlightedErrorId === error.errorId;

          return (
            <Card
              key={error.errorId}
              ref={(el) => {
                if (el) errorRefs.current.set(error.errorId, el);
              }}
              className={`transition-all duration-300 ${
                isHighlighted
                  ? `ring-2 ring-offset-2 ${config.borderColor} ${config.bgColor}`
                  : "hover:shadow-md"
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div
                      className={`p-2 rounded-full ${config.color} text-white mt-1`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg">{error.title}</CardTitle>
                        <Badge variant={config.badge as any}>
                          {error.severity}
                        </Badge>
                      </div>
                      <CardDescription>{error.description}</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Regulations Section */}
                <div>
                  <h4 className="font-semibold mb-2 text-sm">
                    Related Regulations
                  </h4>
                  <div className="space-y-2">
                    {error.regulations.map((reg) => (
                      <div
                        key={reg.regulationId}
                        className="p-3 bg-muted rounded-lg text-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="font-semibold flex items-center gap-2">
                              {reg.title}
                              <span className="text-muted-foreground font-normal">
                                ({reg.clause})
                              </span>
                            </div>
                            <p className="text-muted-foreground mt-1">
                              {reg.description}
                            </p>
                          </div>
                          {reg.link && (
                            <Button variant="ghost" size="sm" asChild>
                              <a
                                href={reg.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1"
                                title={`View ${reg.title} regulation`}
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* View in Document Button */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => onViewInDocument(error.highlightIds)}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View in Document ({error.highlightIds.length} location
                  {error.highlightIds.length !== 1 ? "s" : ""})
                </Button>
              </CardContent>
            </Card>
          );
        })}

        {errors.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Info className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                No errors found in this audit
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </ScrollArea>
  );
}
