import { Suspense } from "react";
import { getIssues, getProjects, getProjectStatuses } from "@/lib/jira";
import { ProjectSelector } from "@/components/project-selector";
import { IssueCard } from "@/components/issue-card";
import { IssueFilters } from "@/components/issue-filters";
import { Skeleton } from "@/components/ui/skeleton";

interface PageProps {
  searchParams: Promise<{ project?: string; status?: string }>;
}

export default async function Home(props: PageProps) {
  const searchParams = await props.searchParams;
  const projectKey = searchParams.project;
  const status = searchParams.status;
  const allProjects = await getProjects();
  
  // Filter to only show specific projects
  const allowedProjectKeys = ['SCX', 'STX', 'SYNTAXHELP'];
  const projects = allProjects.filter(project => allowedProjectKeys.includes(project.key));
  
  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Jira Issues</h1>
          <p className="text-muted-foreground mt-1">
            {projectKey ? `Showing issues for project ${projectKey}` : "Select a project to view issues"}
          </p>
        </div>
        <ProjectSelector initialProjects={projects} />
      </div>

      <div className="mt-8">
        {!projectKey ? (
          <div className="text-center py-20 bg-slate-50 rounded-lg border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h2 className="text-xl font-semibold mb-2">No Project Selected</h2>
            <p className="text-slate-500">Please enter a Jira project key above to fetch issues.</p>
          </div>
        ) : (
          <Suspense fallback={<IssuesSkeleton />}>
            <IssueList projectKey={projectKey} status={status} />
          </Suspense>
        )}
      </div>
    </main>
  );
}

async function IssueList({ projectKey, status }: { projectKey: string; status?: string }) {
  // Fetch issues with server-side filtering and recursive pagination (to get all)
  const issues = await getIssues(projectKey, status, 500); // 500 is just a safety max if recursion has a limit, but here it acts as 'maxResults' param which we used for pagination batch size in previous attempts, but now updated to be robust loop.

  // Fetch available statuses for the project to populate the filter
  const helperStatuses = await getProjectStatuses(projectKey);
  const uniqueStatuses = helperStatuses.map(s => s.name).sort();

  if (issues.length === 0) {
    return (
      <div className="space-y-6">
        <IssueFilters availableStatuses={uniqueStatuses} />
        <div className="text-center py-10">
          <p>No issues found for project {projectKey} with status "{status || 'All'}".</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <IssueFilters availableStatuses={uniqueStatuses} />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} />
        ))}
      </div>
    </div>
  );
}

function IssuesSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex flex-col space-y-3">
          <Skeleton className="h-[125px] w-full rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
      ))}
    </div>
  );
}
