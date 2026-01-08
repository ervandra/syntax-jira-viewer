import { Suspense } from "react";
import Link from "next/link";
import { getIssueDetail } from "@/lib/jira";
import { BasicInfo } from "@/components/issue-detail/basic-info";
import { CommentList } from "@/components/issue-detail/comment-list";
import { HistoryList } from "@/components/issue-detail/history-list";
import { CustomFields } from "@/components/issue-detail/custom-fields";
import { SLAStatus } from "@/components/issue-detail/sla-status";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ADFRenderer } from "@/components/issue-detail/adf-renderer";
import { CollapsibleSection } from "@/components/issue-detail/collapsible-section";

interface PageProps {
  params: Promise<{ key: string }>;
}

export default async function IssuePage(props: PageProps) {
  const params = await props.params;
  const issueKey = params.key;
  const issue = await getIssueDetail(issueKey);

  if (!issue) {
    return (
      <div className="container mx-auto p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Issue Not Found</h1>
        <p className="mb-4">Could not find issue with key {issueKey}</p>
        <Link href="/">
            <Button>Back to List</Button>
        </Link>
      </div>
    );
  }

  const { fields } = issue;
  const attachments = fields.attachment;

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="mb-6">
        <Link href={`/?project=${fields.project.key}`}>
          <Button variant="ghost" size="sm" className="pl-0 gap-1 text-slate-500 hover:text-slate-900">
            <ChevronLeft className="w-4 h-4" />
            Back to Project Issues
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content: Summary, Description, Comments, History */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                <span>{fields.project.name}</span>
                <span>/</span>
                <span>{issue.key}</span>
            </div>
            <h1 className="text-3xl font-bold leading-tight text-slate-900">{fields.summary}</h1>
          </div>

          <div className="prose dark:prose-invert max-w-none">
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            {fields.description ? (
                 typeof fields.description === 'string' ? (
                     <p>{fields.description}</p>
                 ) : (
                     <ADFRenderer node={fields.description} attachments={attachments} />
                 )
            ) : (
                <p className="text-slate-500 italic">No description provided.</p>
            )}
          </div>

          <CollapsibleSection
             title={`Comments (${fields.comment?.total || 0})`}
          >
             <CommentList comments={fields.comment?.comments} attachments={attachments} />
          </CollapsibleSection>

          <div className="space-y-4">
             <h3 className="text-lg font-semibold">History</h3>
             <HistoryList histories={issue.changelog?.histories} />
          </div>
        </div>

        {/* Sidebar: Basic Details, Custom Fields */}
        <div className="space-y-6">
           <BasicInfo issue={issue} />
           <SLAStatus 
             histories={issue.changelog?.histories} 
             created={fields.created}
             currentStatus={fields.status.name}
           />
           <CustomFields fields={fields} />
        </div>
      </div>
    </main>
  );
}
