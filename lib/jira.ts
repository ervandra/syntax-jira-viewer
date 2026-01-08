import { JiraIssue, JiraSearchResponse, JiraProject, JiraStatus } from "@/types/jira";

const JIRA_DOMAIN = process.env.JIRA_DOMAIN || "your-domain.atlassian.net";
const JIRA_EMAIL = process.env.JIRA_EMAIL || "email@example.com";
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN || "api-token";

// Helper to sanitize domain
const getBaseUrl = () => {
  let domain = JIRA_DOMAIN.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return `https://${domain}/rest/api/3`;
};

const getAuthHeader = () => {
  return `Basic ${Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString("base64")}`;
};

// ... imports

export async function getProjects(): Promise<JiraProject[]> {
  // If no credentials, return mock data
  if (process.env.JIRA_API_TOKEN === "mock") {
     return [
         { id: "1", key: "DEMO", name: "Demo Project", avatarUrls: {} },
         { id: "2", key: "TEST", name: "Test Project", avatarUrls: {} }
     ];
  }

  const baseUrl = getBaseUrl();
  try {
    const response = await fetch(`${baseUrl}/project`, {
      headers: {
        Authorization: getAuthHeader(),
        Accept: "application/json",
      },
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
        console.error(`[Jira] Failed to fetch projects: ${response.status} ${response.statusText}`);
        return [];
    }

    const data: JiraProject[] = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching projects:", error);
    return [];
  }
}



export async function getProjectStatuses(projectKey: string): Promise<JiraStatus[]> {
    if (process.env.JIRA_API_TOKEN === "mock") {
        return [
            { id: "1", name: "To Do", iconUrl: "", statusCategory: { id: 2, key: "new", colorName: "blue-gray", name: "To Do" } },
            { id: "2", name: "In Progress", iconUrl: "", statusCategory: { id: 4, key: "indeterminate", colorName: "yellow", name: "In Progress" } },
            { id: "3", name: "Done", iconUrl: "", statusCategory: { id: 3, key: "done", colorName: "green", name: "Done" } }
        ];
    }

    const baseUrl = getBaseUrl();
    try {
        const response = await fetch(`${baseUrl}/project/${projectKey}/statuses`, {
            headers: {
                Authorization: getAuthHeader(),
                Accept: "application/json",
            },
            next: { revalidate: 300 },
        });

        if (!response.ok) {
            console.error(`[Jira] Failed to fetch statuses: ${response.status}`);
            return [];
        }

        // The endpoint returns an array of issue types, each with statuses. We need to flatten and deduplicate.
        const data: any[] = await response.json();
        const statuses = new Map<string, JiraStatus>();
        
        data.forEach(issueType => {
            issueType.statuses.forEach((status: JiraStatus) => {
                statuses.set(status.name, status);
            });
        });

        return Array.from(statuses.values());
    } catch (error) {
        console.error("Error fetching project statuses:", error);
        return [];
    }
}

export async function getIssues(projectKey: string, status?: string, maxResults: number = 500): Promise<JiraIssue[]> {
  // If no credentials, return mock data
  if (process.env.JIRA_API_TOKEN === "mock") {
    return getMockIssues(projectKey);
  }

  const baseUrl = getBaseUrl();
  console.log(`[Jira] Fetching issues for project: ${projectKey} from ${baseUrl}`);

  try {
    let jql = `project = "${projectKey}"`;
    if (status && status !== "ALL" && status !== "All") {
        jql += ` AND status = "${status}"`;
    }
    jql += ` ORDER BY created DESC`;

    const url = `${baseUrl}/search/jql`;
    let allIssues: JiraIssue[] = [];
    let nextPageToken: string | undefined = undefined;
    const maxResults = 100; // Jira limit per page

    do {
         // Log masked URL for debugging
        console.log(`[Jira] Request URL: ${url} (POST)${nextPageToken ? ` - nextPageToken: ${nextPageToken}` : ' - initial page'}`);

        const requestBody: any = {
            jql,
            fields: ["summary", "status", "assignee", "priority", "created", "updated"],
            maxResults: maxResults,
        };

        if (nextPageToken) {
            requestBody.nextPageToken = nextPageToken;
        }

        const response = await fetch(url, {
            method: "POST",
            headers: {
            Authorization: getAuthHeader(),
            Accept: "application/json",
            "Content-Type": "application/json",
            },
            body: JSON.stringify(requestBody),
            next: { revalidate: 60 },
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error(`[Jira] Error response: ${response.status} ${response.statusText}`, errorBody);
            throw new Error(`Failed to fetch issues: ${response.status} ${response.statusText}`);
        }

        const data: any = await response.json();
        const issues = data.issues || [];
        allIssues = [...allIssues, ...issues];
        nextPageToken = data.nextPageToken;
        
        console.log(`[Jira] Fetched ${issues.length} issues. Total so far: ${allIssues.length}`);

        if (issues.length === 0) break; // Safety break

    } while (nextPageToken);

    return allIssues;
  } catch (error) {
    console.error("Error fetching issues:", error);
    return [];
  }
}

export async function getIssueDetail(issueKey: string): Promise<JiraIssue | null> {
    // If no credentials, return mock data
    if (process.env.JIRA_API_TOKEN === "mock") {
      return getMockIssueDetail(issueKey);
    }
  
  try {
      const baseUrl = getBaseUrl();
      const response = await fetch(
        `${baseUrl}/issue/${issueKey}?expand=changelog,renderedFields,names&fields=*all`,
        {
          headers: {
            Authorization: getAuthHeader(),
            Accept: "application/json",
          },
          next: { revalidate: 60 },
        }
      );
  
      if (!response.ok) {
        throw new Error(`Failed to fetch issue ${issueKey}: ${response.statusText}`);
      }
  
      const data: JiraIssue = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching issue ${issueKey}:`, error);
      return null;
    }
}

// Mock Data Generators for Development
function getMockIssues(projectKey: string): JiraIssue[] {
  return Array.from({ length: 5 }).map((_, i) => ({
    id: `1000${i}`,
    key: `${projectKey}-${i + 1}`,
    self: "",
    fields: {
      summary: `Sample Issue ${i + 1} for ${projectKey}`,
      status: {
        id: "1",
        name: i % 2 === 0 ? "To Do" : "In Progress",
        iconUrl: "",
        statusCategory: { id: 2, key: "new", colorName: "blue-gray", name: "To Do" }
      },
      priority: { id: "1", name: "High", iconUrl: "" },
      assignee: { accountId: "1", displayName: "Ahmad Van", avatarUrls: {} },
      reporter: { accountId: "2", displayName: "Jane Doe", avatarUrls: {} },
      project: { id: "1", key: projectKey, name: "Demo Project", avatarUrls: {} },
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    }
  }));
}

function getMockIssueDetail(issueKey: string): JiraIssue {
    return {
        id: "10001",
        key: issueKey,
        self: "",
        fields: {
            summary: `Detailed view of ${issueKey}`,
            description: "This is a detailed description of the issue.",
            status: {
                id: "1",
                name: "In Progress",
                iconUrl: "",
                statusCategory: { id: 4, key: "indeterminate", colorName: "yellow", name: "In Progress" }
            },
            priority: { id: "2", name: "Medium", iconUrl: "" },
            assignee: { accountId: "1", displayName: "Ahmad Van", avatarUrls: {} },
            reporter: { accountId: "2", displayName: "Jane Doe", avatarUrls: {} },
            project: { id: "1", key: issueKey.split('-')[0], name: "Demo Project", avatarUrls: {} },
            created: new Date(Date.now() - 86400000).toISOString(),
            updated: new Date().toISOString(),
            comment: {
                total: 2,
                comments: [
                    {
                        id: "1",
                        author: { accountId: "2", displayName: "Jane Doe", avatarUrls: {} },
                        body: "This is a comment.",
                        renderedBody: "<p>This is a comment.</p>",
                        created: new Date(Date.now() - 3600000).toISOString(),
                        updated: new Date(Date.now() - 3600000).toISOString(),
                    }
                ]
            }
        },
        changelog: {
            startAt: 0,
            maxResults: 10,
            total: 2,
            histories: [
                {
                    id: "1",
                    author: { accountId: "1", displayName: "Ahmad Van", avatarUrls: {} },
                    created: new Date(Date.now() - 7200000).toISOString(),
                    items: [
                        {
                            field: "status",
                            fieldtype: "jira",
                            from: "1",
                            fromString: "To Do",
                            to: "3",
                            toString: "In Progress"
                        }
                    ]
                }
            ]
        }
    };
}
