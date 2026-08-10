export type BackupType =
  | "Manual"
  | "Imported"
  | "Automatic";

export interface BackupFile {
  schemaVersion: 1;
  application: "ZAMZ Gaming Admin";
  createdAt: string;
  backupType: BackupType;
  appVersion: string;
  storage: Record<string, string>;
}

export interface BackupHistoryItem {
  id: string;
  fileName: string;
  createdAt: string;
  type: BackupType;
  keyCount: number;
  sizeBytes: number;
}

export interface RestoreResult {
  restoredKeys: number;
  ignoredKeys: number;
}
