export interface JiraProject {
  id: string;
  key: string;
  name: string;
  avatarUrls: Record<string, string>;
}

export interface JiraUser {
  accountId: string;
  displayName: string;
  emailAddress?: string;
  avatarUrls: Record<string, string>;
}

export interface JiraStatus {
  id: string;
  name: string;
  iconUrl: string;
  statusCategory: {
    id: number;
    key: string;
    colorName: string;
    name: string;
  };
}

export interface JiraPriority {
  id: string;
  name: string;
  iconUrl: string;
}

export interface JiraComment {
  id: string;
  author: JiraUser;
  body: any; // Using any for complex Atlassian Document format, or we can use renderedBody
  renderedBody?: string;
  created: string;
  updated: string;
}

export interface JiraHistoryItem {
  field: string;
  fieldtype: string;
  from: string | null;
  fromString: string | null;
  to: string | null;
  toString: string | null;
}

export interface JiraChangelogGroup {
  id: string;
  author: JiraUser;
  created: string;
  items: JiraHistoryItem[];
}



export interface JiraAttachment {
  id: string;
  filename: string;
  mimeType: string;
  content: string; // URL
  thumbnail?: string;
  size: number;
}

export interface JiraIssueFields {
  summary: string;
  description?: any; // Atlassian Document
  status: JiraStatus;
  priority: JiraPriority;
  assignee: JiraUser | null;
  reporter: JiraUser | null;
  project: JiraProject;
  created: string;
  updated: string;
  attachment?: JiraAttachment[];
  comment?: {
    comments: JiraComment[];
    total: number;
  };
  // Custom fields will be indexed by string keys
  [key: string]: any;
}

export interface JiraIssue {
  id: string;
  key: string;
  self: string;
  fields: JiraIssueFields;
  changelog?: {
    startAt: number;
    maxResults: number;
    total: number;
    histories: JiraChangelogGroup[];
  };
}

export interface JiraSearchResponse {
  startAt: number;
  maxResults: number;
  total: number;
  issues: JiraIssue[];
}
