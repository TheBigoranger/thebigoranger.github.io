import { parsePeriod } from "./dates.ts";

interface Entry {
  time: string;
  location?: string;
}

export interface EntryGroup<T> {
  organization: string;
  location?: string;
  entries: T[];
}

/** Group neighbours at the same organization and place, so a list sorted by date stays in order. */
export function groupByOrganization<T extends Entry>(
  entries: readonly T[],
  organizationOf: (entry: T) => string,
): EntryGroup<T>[] {
  const groups: EntryGroup<T>[] = [];
  for (const entry of entries) {
    const organization = organizationOf(entry);
    const last = groups.at(-1);
    if (last?.organization === organization && last.location === entry.location) last.entries.push(entry);
    else groups.push({ organization, location: entry.location, entries: [entry] });
  }
  return groups;
}

/** Whether the entries together span less than a year. */
export function isBrief(entries: readonly Entry[]): boolean {
  const periods = entries.map(({ time }) => parsePeriod(time));
  const start = new Date(Math.min(...periods.map((period) => period.start)));
  const end = Math.max(...periods.map((period) => period.end));
  return end < start.setFullYear(start.getFullYear() + 1);
}

/** The bullets that say something the description does not. */
export function extraDetails({ description, details = [] }: { description?: string; details?: string[] }): string[] {
  return details.filter((detail) => detail !== description);
}

/** Split "Control, Optimization, MATLAB"; an empty text has no skills. */
export function splitSkills(skills = ""): string[] {
  return skills.split(", ").filter(Boolean);
}
