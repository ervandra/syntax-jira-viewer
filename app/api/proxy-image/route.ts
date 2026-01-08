import { NextRequest, NextResponse } from "next/server";

const JIRA_DOMAIN = process.env.JIRA_DOMAIN || "your-domain.atlassian.net";
const JIRA_EMAIL = process.env.JIRA_EMAIL || "email@example.com";
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN || "api-token";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get("url");

  if (!url) {
    return new NextResponse("Missing URL parameter", { status: 400 });
  }

  // Security check: ensure the URL belongs to the configured Jira domain
  // Remove protocols for comparison
  const cleanJiraDomain = JIRA_DOMAIN.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const targetUrl = new URL(url);
  
  if (!targetUrl.hostname.endsWith(cleanJiraDomain)) {
      return new NextResponse("Forbidden: Invalid domain", { status: 403 });
  }

  try {
    const authHeader = `Basic ${Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString("base64")}`;
    
    const response = await fetch(url, {
      headers: {
        Authorization: authHeader,
      },
      // Important for images
      cache: "force-cache",
    });

    if (!response.ok) {
      return new NextResponse(`Failed to fetch image: ${response.statusText}`, { status: response.status });
    }

    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const buffer = await response.arrayBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Error proxying image:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
