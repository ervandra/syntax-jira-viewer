import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JiraIssue } from "@/types/jira";
import { Calendar, User, Clock } from "lucide-react";
import { calculateAging, getAgingColor, calculateAgeInDays } from "@/lib/aging";

interface IssueCardProps {
  issue: JiraIssue;
}

export function IssueCard({ issue }: IssueCardProps) {
  const { fields } = issue;
  
  // Calculate aging from created to last updated
  const aging = calculateAging(fields.created, fields.updated);
  const ageInDays = calculateAgeInDays(fields.created, fields.updated);
  const agingColorClass = getAgingColor(ageInDays);
  
  // Determine if we should show "SLA" or "Aging" based on status
  const isCompleted = fields.status.name === "Done" || fields.status.name === "Resolved In Prod";
  const agingLabel = isCompleted ? "SLA" : "Aging";
  
  // Helper for status color (basic mapping)
  const getStatusColor = (categoryKey: string) => {
    switch (categoryKey) {
      case "new": return "bg-blue-500 hover:bg-blue-600";
      case "indeterminate": return "bg-yellow-500 hover:bg-yellow-600";
      case "done": return "bg-green-500 hover:bg-green-600";
      default: return "bg-slate-500 hover:bg-slate-600";
    }
  };

  return (
    <Link href={`/issue/${issue.key}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col justify-between">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <Badge variant="outline" className="mr-2 mb-1">{issue.key}</Badge>
            <Badge className={getStatusColor(fields.status.statusCategory.key)}>
                {fields.status.name}
            </Badge>
          </div>
          <CardTitle className="text-lg leading-tight mt-1 line-clamp-2">
            {fields.summary}
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-2 text-sm text-slate-500">
           <div className="flex items-center gap-1 mb-1">
             <User className="w-3 h-3" />
             <span>{fields.assignee ? fields.assignee.displayName : "Unassigned"}</span>
           </div>
           <div className="flex items-center gap-1">
             <Clock className="w-3 h-3" />
             <span className={agingColorClass} title={`Created: ${new Date(fields.created).toLocaleString()}\nLast Updated: ${new Date(fields.updated).toLocaleString()}`}>
               {agingLabel}: {aging}
             </span>
           </div>
        </CardContent>
        <CardFooter className="pt-0 text-xs text-slate-400 flex justify-between items-center">
             <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{new Date(fields.created).toLocaleDateString()}</span>
             </div>
             <div>{fields.priority.name}</div>
        </CardFooter>
      </Card>
    </Link>
  );
}
