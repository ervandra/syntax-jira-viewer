"use client";

import { calculateSLA, formatDuration } from "@/lib/sla-utils";
import { JiraChangelogGroup } from "@/types/jira";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SLAStatusProps {
  histories?: JiraChangelogGroup[];
  created: string;
  currentStatus: string;
}

export function SLAStatus({ histories, created, currentStatus }: SLAStatusProps) {
  const metrics = calculateSLA(histories, created, currentStatus);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          SLA Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="relative border-l border-slate-200 ml-2 pl-6 space-y-6">
            {metrics.map((metric, index) => (
              <div key={metric.status} className="relative text-sm">
                <div
                  className={cn(
                    "absolute -left-[29px] top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center bg-white",
                    metric.isActive
                      ? "border-blue-500 text-blue-500"
                      : metric.durationMs > 0
                      ? "border-slate-400 text-slate-400"
                      : "border-slate-200 text-slate-200"
                  )}
                >
                  {metric.isActive ? (
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                  ) : metric.durationMs > 0 ? (
                    <div className="w-2 h-2 rounded-full bg-slate-400" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-transparent" />
                  )}
                </div>
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <span
                      className={cn(
                        "font-medium",
                        metric.isActive ? "text-slate-900" : "text-slate-500"
                      )}
                    >
                      {metric.status}
                    </span>
                    {metric.isActive && (
                      <Badge variant="secondary" className="mt-1 w-fit text-xs px-2 py-0 h-5">
                        Current
                      </Badge>
                    )}
                  </div>
                  <div className="font-mono text-slate-600">
                    {formatDuration(metric.durationMs)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
