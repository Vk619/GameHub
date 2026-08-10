import type { PcGroupOption } from "../types/couponTypes";

const STORAGE_KEYS = [
  "zamz-pc-groups-v1",
  "zamz-gaming-pricing-v1",
  "zamz-live-floor-v1",
];

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function scan(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (!isRecord(value)) return [];

  for (const key of ["pcGroups", "groups", "zones", "computerGroups"]) {
    if (Array.isArray(value[key])) return value[key] as unknown[];
  }

  for (const nested of Object.values(value)) {
    const found = scan(nested);
    if (found.length) return found;
  }

  return [];
}

export function loadPcGroupOptions(): PcGroupOption[] {
  for (const key of STORAGE_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;

      const groups = scan(JSON.parse(raw))
        .filter(isRecord)
        .map((record, index) => ({
          id:
            (typeof record.id === "string" && record.id) ||
            (typeof record.groupId === "string" && record.groupId) ||
            `pc-group-${index}`,
          name:
            (typeof record.name === "string" && record.name) ||
            (typeof record.groupName === "string" && record.groupName) ||
            `PC Group ${index + 1}`,
        }));

      if (groups.length) return groups;
    } catch {
      // Try the next known storage key.
    }
  }

  return [
    { id: "standard-zone", name: "Standard Zone" },
    { id: "premium-zone", name: "Premium Zone" },
    { id: "tournament-zone", name: "Tournament Zone" },
  ];
}
