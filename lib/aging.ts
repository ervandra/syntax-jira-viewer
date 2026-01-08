/**
 * Calculate the aging (time elapsed) between two dates
 * @param startDate - The start date (ISO string or Date)
 * @param endDate - The end date (ISO string or Date), defaults to now
 * @returns A human-readable string like "2d 3h" or "5h 30m", or "-" if no change
 */
export function calculateAging(startDate: string | Date, endDate?: string | Date): string {
  const start = new Date(startDate).getTime();
  const end = endDate ? new Date(endDate).getTime() : Date.now();
  
  const diffMs = end - start;
  
  // If created and updated are the same, show "-"
  if (diffMs === 0) {
    return "-";
  }
  
  if (diffMs < 0) {
    return "0m";
  }
  
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  
  // Format based on magnitude
  if (diffMonths >= 1) {
    const remainingDays = diffDays % 30;
    return remainingDays > 0 ? `${diffMonths}mo ${remainingDays}d` : `${diffMonths}mo`;
  } else if (diffWeeks >= 1) {
    const remainingDays = diffDays % 7;
    return remainingDays > 0 ? `${diffWeeks}w ${remainingDays}d` : `${diffWeeks}w`;
  } else if (diffDays >= 1) {
    const remainingHours = diffHours % 24;
    return remainingHours > 0 ? `${diffDays}d ${remainingHours}h` : `${diffDays}d`;
  } else if (diffHours >= 1) {
    const remainingMinutes = diffMinutes % 60;
    return remainingMinutes > 0 ? `${diffHours}h ${remainingMinutes}m` : `${diffHours}h`;
  } else {
    return `${diffMinutes}m`;
  }
}

/**
 * Get the aging color based on the duration
 * @param ageInDays - Age in days
 * @returns Tailwind color class
 */
export function getAgingColor(ageInDays: number): string {
  if (ageInDays >= 30) {
    return "text-red-600 font-semibold"; // Critical - over a month
  } else if (ageInDays >= 14) {
    return "text-orange-600 font-semibold"; // Warning - over 2 weeks
  } else if (ageInDays >= 7) {
    return "text-yellow-600"; // Caution - over a week
  } else {
    return "text-slate-500"; // Normal
  }
}

/**
 * Calculate age in days for color coding
 * @param startDate - The start date
 * @param endDate - The end date, defaults to now
 * @returns Age in days
 */
export function calculateAgeInDays(startDate: string | Date, endDate?: string | Date): number {
  const start = new Date(startDate).getTime();
  const end = endDate ? new Date(endDate).getTime() : Date.now();
  const diffMs = end - start;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}
