export const CAMPUS_KEYS = [
  "ROSEBANK",
  "CENTRAL_JOHANNESBURG",
  "EKHURULENI_TVET",
  "OTHER",
] as const;

export type CampusKey = (typeof CAMPUS_KEYS)[number];

export const CAMPUS_OPTIONS = [
  { key: "ROSEBANK", label: "Rosebank" },
  { key: "CENTRAL_JOHANNESBURG", label: "Central Johannesburg Campus" },
  { key: "EKHURULENI_TVET", label: "Ekhuruleni TVET Campus" },
  { key: "OTHER", label: "Other" },
] as const satisfies readonly { key: CampusKey; label: string }[];

const campusKeySet: ReadonlySet<string> = new Set(CAMPUS_KEYS);

export function isCampusKey(value: string): value is CampusKey {
  return campusKeySet.has(value);
}

export function getCampusLabel(
  campus: CampusKey | null,
  campusOther: string | null,
) {
  if (!campus) {
    return null;
  }
  if (campus === "OTHER") {
    return campusOther || "Other";
  }
  return CAMPUS_OPTIONS.find((option) => option.key === campus)?.label ?? null;
}
