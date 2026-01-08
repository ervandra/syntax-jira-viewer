import { JiraChangelogGroup } from "@/types/jira";

export const SLA_STATUS_ORDER = [
  "Backlog / created",
  "Work in progress",
  "internal testing",
  "Waiting Acceptance DEV",
  "Feedback DEV",
  "Waiting Acceptance STAGING",
  "Feedback STAGING",
  "Ready to Prod",
  "Resolved in Prod",
];

const FINAL_STATUS = "Resolved in Prod";

const STATUS_MAPPING: Record<string, string> = {
  "Backlog": "Backlog / created",
  "Open": "Backlog / created",
  "To Do": "Backlog / created",
  "In Progress": "Work in progress",
  "Done": "Resolved in Prod",
  "Resolved": "Resolved in Prod",
  // Handle specific typos/variations from user report
  "Waiting Acceptace STAGING": "Waiting Acceptance STAGING",
};

function getMappedStatus(status: string | null): string {
  if (!status) return "";
  
  // 1. Check mapping table first (handling exact overrides)
  if (STATUS_MAPPING[status]) return STATUS_MAPPING[status];

  // 2. Check exact match in SLA_STATUS_ORDER
  if (SLA_STATUS_ORDER.includes(status)) return status;

  // 3. Check case-insensitive match in SLA_STATUS_ORDER
  const normalizedInput = status.toLowerCase().trim();
  const found = SLA_STATUS_ORDER.find(s => s.toLowerCase().trim() === normalizedInput);
  if (found) return found;

  return status;
}

export interface SLAMetric {
  status: string;
  durationMs: number;
  isActive: boolean;
}

export function formatDuration(ms: number): string {
  if (ms <= 0) return "-";

  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days}d ${hours % 24}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  return `${minutes}m`;
}

export function calculateSLA(
  histories: JiraChangelogGroup[] | undefined,
  createdDate: string,
  currentStatus: string
): SLAMetric[] {
  const now = new Date();
  const created = new Date(createdDate);
  const durationMap = new Map<string, number>();

  // Initialize all defined statuses with 0
  SLA_STATUS_ORDER.forEach((s) => durationMap.set(s, 0));

  // If no history, everything is in current status since creation
  if (!histories || histories.length === 0) {
    // Attempt to map current status to our list, or add it if missing
    // normalizer.
    // Use the mapped current status.
    const mappedCurrent = getMappedStatus(currentStatus);
    const duration = now.getTime() - created.getTime();
    durationMap.set(mappedCurrent, duration);
    
    return generateResult(durationMap, currentStatus);
  }

  // Flatten and sort history
  // We strictly look for field="status"
  const statusChanges = histories
    .flatMap((group) =>
      group.items
        .filter((item) => item.field === "status")
        .map((item) => ({
          created: new Date(group.created).getTime(),
          from: getMappedStatus(item.fromString),
          to: getMappedStatus(item.toString),
        }))
    )
    .sort((a, b) => a.created - b.created);

  let lastTime = created.getTime();
  // Initial status could be inferred from the first change's "from"
  // If first change is "Backlog" -> "In Progress", initial was "Backlog"
  // Default to mapped first status if undefined
  let currentTrackedStatus = statusChanges.length > 0 ? statusChanges[0].from : getMappedStatus("Backlog"); 

  // If the first transition "from" is null (shouldn't happen often in well-formed history but possible),
  // fallback to the first ordered status.
  if (!currentTrackedStatus) {
      currentTrackedStatus = SLA_STATUS_ORDER[0];
  }

  for (const change of statusChanges) {
    const diff = change.created - lastTime;
    if (diff > 0 && currentTrackedStatus) {
      const existing = durationMap.get(currentTrackedStatus) || 0;
      durationMap.set(currentTrackedStatus, existing + diff);
    }
    
    // Move time forward
    lastTime = change.created;
    currentTrackedStatus = change.to;
  }

  // Add time from last change until now, UNLESS we are in the final status
  if (currentTrackedStatus) {
    if (normalizeStatus(currentTrackedStatus) === normalizeStatus(FINAL_STATUS)) {
      // For final status, we want the TOTAL time from creation to when it entered this status.
      // And we do NOT add the time from lastTime (entry to final status) to now.
      
      // The duration in the map for FINAL_STATUS is currently 0 (or accumulated previous visits if any, though unlikely for final).
      // We want to SET it to (lastTime - created.getTime()).
      
      // However, if we simply want to show "how long it took to get here", that is exactly (lastTime - created.getTime()).
      // We overwrite whatever is there because this is the final state.
      durationMap.set(currentTrackedStatus, lastTime - created.getTime());
      
    } else {
      // Normal behavior: add time since last change to now
      const diff = now.getTime() - lastTime;
      const existing = durationMap.get(currentTrackedStatus) || 0;
      durationMap.set(currentTrackedStatus, existing + diff);
    }
  }

  return generateResult(durationMap, currentStatus);
}

function generateResult(durationMap: Map<string, number>, currentStatus: string): SLAMetric[] {
  // We return the mapped statuses in order, plus any others found that weren't in the list
  const result: SLAMetric[] = [];
  const processed = new Set<string>();
  const normalizedCurrent = normalizeStatus(getMappedStatus(currentStatus));

  // 1. Add ordered known statuses
  for (const status of SLA_STATUS_ORDER) {
    result.push({
      status: status,
      durationMs: durationMap.get(status) || 0,
      isActive: normalizeStatus(status) === normalizedCurrent,
    });
    processed.add(status);
  }

  // 2. Add any other statuses found in history that are not in the order list
  for (const [status, duration] of durationMap.entries()) {
    if (!processed.has(status) && duration > 0) {
      // Maybe we want to append them or ignore? 
      // User asked specifically for the hierarchical order. 
      // But we should probably show them if they exist to avoid hidden time.
      // For now, let's append them at the end.
      result.push({
        status: status,
        durationMs: duration,
        isActive: normalizeStatus(status) === normalizedCurrent,
      });
    }
  }

  return result;
}

function normalizeStatus(s: string): string {
    return s.toLowerCase().trim();
}
