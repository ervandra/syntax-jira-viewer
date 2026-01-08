import { JiraIssue } from "@/types/jira";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, Flag, Activity } from "lucide-react";

export function BasicInfo({ issue }: { issue: JiraIssue }) {
  const { fields } = issue;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-slate-500">Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="text-xs text-slate-500 mb-1">Status</div>
          <Badge>{fields.status.name}</Badge>
        </div>
        <div>
           <div className="text-xs text-slate-500 mb-1">Priority</div>
           <div className="flex items-center gap-2">
             <Flag className="w-4 h-4 text-red-500" />
             <span className="text-sm font-medium">{fields.priority.name}</span>
           </div>
        </div>
        <div>
           <div className="text-xs text-slate-500 mb-1">Assignee</div>
           <div className="flex items-center gap-2">
             <User className="w-4 h-4 text-slate-500" />
             <span className="text-sm">{fields.assignee ? fields.assignee.displayName : "Unassigned"}</span>
           </div>
        </div>
        <div>
           <div className="text-xs text-slate-500 mb-1">Reporter</div>
           <div className="flex items-center gap-2">
             <User className="w-4 h-4 text-slate-500" />
             <span className="text-sm">{fields.reporter ? fields.reporter.displayName : "Anonymous"}</span>
           </div>
        </div>
        <div>
           <div className="text-xs text-slate-500 mb-1">Created</div>
           <div className="flex items-center gap-2">
             <Calendar className="w-4 h-4 text-slate-500" />
             <span className="text-sm">{new Date(fields.created).toLocaleDateString()}</span>
           </div>
        </div>
        <div>
           <div className="text-xs text-slate-500 mb-1">Updated</div>
           <div className="flex items-center gap-2">
             <Activity className="w-4 h-4 text-slate-500" />
             <span className="text-sm">{new Date(fields.updated).toLocaleDateString()}</span>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
