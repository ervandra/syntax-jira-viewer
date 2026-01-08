import { JiraChangelogGroup } from "@/types/jira";
import { Badge } from "@/components/ui/badge";

interface HistoryListProps {
  histories?: JiraChangelogGroup[];
}

export function HistoryList({ histories }: HistoryListProps) {
  if (!histories || histories.length === 0) {
    return <div className="text-sm text-slate-500">No history available.</div>;
  }

  return (
    <div className="w-full rounded-md border p-4">
      {histories.map((group) => (
        <div key={group.id} className="mb-4 relative pl-4 border-l border-slate-200 last:mb-0">
          <div className="text-xs text-slate-500 mb-1">
            <span className="font-semibold text-slate-700">{group.author.displayName}</span> made changes - {new Date(group.created).toLocaleString()}
          </div>
          <div className="space-y-1">
            {group.items.map((item, idx) => (
              <div key={idx} className="text-sm">
                <span className="font-medium text-slate-600 capitalize">{item.field}</span>:{" "}
                <span className="line-through text-slate-400 mr-1">{item.fromString || "Empty"}</span>
                <span className="text-slate-400">→</span>{" "}
                <Badge variant="secondary" className="font-normal">{item.toString || "Empty"}</Badge>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
