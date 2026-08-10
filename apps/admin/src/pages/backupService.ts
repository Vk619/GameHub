import type {
  BackupFile,
  BackupHistoryItem,
  BackupType,
  RestoreResult,
} from "./types";

export const BACKUP_HISTORY_KEY =
  "zamz-gaming-backup-history";

export const AUTO_BACKUP_KEY =
  "zamz-gaming-auto-backup-enabled";

export const LAST_AUTO_BACKUP_KEY =
  "zamz-gaming-last-auto-backup";

const APP_KEY_PREFIXES = [
  "zamz-",
  "zamz_",
  "gamehub-",
  "gamehub_",
];

const EXCLUDED_KEYS = new Set([
  BACKUP_HISTORY_KEY,
  LAST_AUTO_BACKUP_KEY,
]);

function isApplicationKey(
  key: string,
): boolean {
  const normalized =
    key.toLowerCase();

  return APP_KEY_PREFIXES.some(
    (prefix) =>
      normalized.startsWith(prefix),
  );
}

export function collectApplicationStorage(): Record<
  string,
  string
> {
  const storage: Record<
    string,
    string
  > = {};

  for (
    let index = 0;
    index < localStorage.length;
    index += 1
  ) {
    const key =
      localStorage.key(index);

    if (
      !key ||
      EXCLUDED_KEYS.has(key) ||
      !isApplicationKey(key)
    ) {
      continue;
    }

    const value =
      localStorage.getItem(key);

    if (value !== null) {
      storage[key] = value;
    }
  }

  return storage;
}

export function createBackup(
  type: BackupType,
): BackupFile {
  return {
    schemaVersion: 1,
    application:
      "ZAMZ Gaming Admin",
    createdAt:
      new Date().toISOString(),
    backupType: type,
    appVersion: "1.0.0",
    storage:
      collectApplicationStorage(),
  };
}

export function serializeBackup(
  backup: BackupFile,
): string {
  return JSON.stringify(
    backup,
    null,
    2,
  );
}

export function getBackupFileName(
  backup: BackupFile,
): string {
  const safeTimestamp =
    backup.createdAt
      .replaceAll(":", "-")
      .replaceAll(".", "-");

  return `ZAMZ-Gaming-Backup-${safeTimestamp}.json`;
}

export function downloadBackup(
  backup: BackupFile,
): void {
  const blob = new Blob(
    [serializeBackup(backup)],
    {
      type: "application/json",
    },
  );

  const url =
    URL.createObjectURL(blob);

  const anchor =
    document.createElement("a");

  anchor.href = url;
  anchor.download =
    getBackupFileName(backup);

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

export function validateBackup(
  value: unknown,
): value is BackupFile {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const candidate =
    value as Partial<BackupFile>;

  return (
    candidate.schemaVersion === 1 &&
    candidate.application ===
      "ZAMZ Gaming Admin" &&
    typeof candidate.createdAt ===
      "string" &&
    typeof candidate.storage ===
      "object" &&
    candidate.storage !== null &&
    !Array.isArray(
      candidate.storage,
    ) &&
    Object.entries(
      candidate.storage,
    ).every(
      ([key, storedValue]) =>
        typeof key === "string" &&
        typeof storedValue ===
          "string",
    )
  );
}

export async function readBackupFile(
  file: File,
): Promise<BackupFile> {
  const text = await file.text();

  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      "The selected file is not valid JSON.",
    );
  }

  if (!validateBackup(parsed)) {
    throw new Error(
      "This is not a valid ZAMZ Gaming backup file.",
    );
  }

  return parsed;
}

export function restoreBackup(
  backup: BackupFile,
): RestoreResult {
  let restoredKeys = 0;
  let ignoredKeys = 0;

  Object.entries(
    backup.storage,
  ).forEach(([key, value]) => {
    if (
      EXCLUDED_KEYS.has(key) ||
      !isApplicationKey(key)
    ) {
      ignoredKeys += 1;
      return;
    }

    localStorage.setItem(
      key,
      value,
    );

    restoredKeys += 1;
  });

  return {
    restoredKeys,
    ignoredKeys,
  };
}

export function clearApplicationData(): number {
  const keysToRemove: string[] =
    [];

  for (
    let index = 0;
    index < localStorage.length;
    index += 1
  ) {
    const key =
      localStorage.key(index);

    if (
      key &&
      isApplicationKey(key) &&
      !EXCLUDED_KEYS.has(key)
    ) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) =>
    localStorage.removeItem(key),
  );

  return keysToRemove.length;
}

export function calculateSize(
  content: string,
): number {
  return new Blob([content]).size;
}

export function loadHistory(): BackupHistoryItem[] {
  try {
    const raw =
      localStorage.getItem(
        BACKUP_HISTORY_KEY,
      );

    if (!raw) {
      return [];
    }

    const parsed =
      JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed
      : [];
  } catch {
    return [];
  }
}

export function saveHistory(
  history: BackupHistoryItem[],
): void {
  localStorage.setItem(
    BACKUP_HISTORY_KEY,
    JSON.stringify(
      history.slice(0, 25),
    ),
  );
}

export function createHistoryItem(
  backup: BackupFile,
): BackupHistoryItem {
  const serialized =
    serializeBackup(backup);

  return {
    id:
      typeof crypto !==
        "undefined" &&
      "randomUUID" in crypto
        ? crypto.randomUUID()
        : `backup-${Date.now()}`,
    fileName:
      getBackupFileName(backup),
    createdAt:
      backup.createdAt,
    type: backup.backupType,
    keyCount:
      Object.keys(
        backup.storage,
      ).length,
    sizeBytes:
      calculateSize(serialized),
  };
}
