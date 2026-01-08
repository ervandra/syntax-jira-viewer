
import { JiraComment, JiraAttachment } from "@/types/jira";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { User } from "lucide-react";
import { ADFRenderer } from "./adf-renderer";

interface CommentListProps {
  comments?: JiraComment[];
  attachments?: JiraAttachment[];
}

export function CommentList({ comments, attachments }: CommentListProps) {
  if (!comments || comments.length === 0) {
    return <div className="text-sm text-slate-500">No comments yet.</div>;
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <Card key={comment.id}>
          <CardHeader className="py-3 bg-slate-50 flex flex-row items-center gap-2 border-b">
             <div className="bg-slate-200 rounded-full p-1">
                <User className="w-3 h-3 text-slate-500" />
             </div>
             <div className="flex flex-col md:flex-row md:items-center md:gap-2">
                 <span className="text-sm font-semibold">{comment.author.displayName}</span>
                 <span className="text-xs text-slate-400">{new Date(comment.created).toLocaleString()}</span>
             </div>
          </CardHeader>
          <CardContent className="pt-4 text-sm max-w-none">
            {comment.body ? (
                 <ADFRenderer node={comment.body} attachments={attachments} />
            ) : comment.renderedBody ? (
                <div dangerouslySetInnerHTML={{ __html: comment.renderedBody }} />
            ) : (
                <p className="text-slate-500 italic">No content</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
