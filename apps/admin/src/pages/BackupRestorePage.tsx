import "./BackupRestorePage.css";

import {
  AlertTriangle,
  ArchiveRestore,
  CheckCircle2,
  Clock3,
  DatabaseBackup,
  Download,
  FileJson,
  HardDrive,
  History,
  RefreshCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  AUTO_BACKUP_KEY,
  LAST_AUTO_BACKUP_KEY,
  clearApplicationData,
  collectApplicationStorage,
  createBackup,
  createHistoryItem,
  downloadBackup,
  loadHistory,
  readBackupFile,
  restoreBackup,
  saveHistory,
  serializeBackup,
} from "./backupService";

import type {
  BackupFile,
  BackupHistoryItem,
} from "./types";

type Message =
  | {
      type: "success" | "error";
      text: string;
    }
  | null;

function formatDateTime(
  value: string,
): string {
  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(new Date(value));
}

function formatBytes(
  bytes: number,
): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(
      bytes / 1024
    ).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(1)} MB`;
}

function BackupRestorePage() {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const [
    history,
    setHistory,
  ] =
    useState<BackupHistoryItem[]>(
      loadHistory,
    );

  const [
    autoBackupEnabled,
    setAutoBackupEnabled,
  ] = useState(
    () =>
      localStorage.getItem(
        AUTO_BACKUP_KEY,
      ) === "true",
  );

  const [
    selectedBackup,
    setSelectedBackup,
  ] =
    useState<BackupFile | null>(
      null,
    );

  const [
    selectedFileName,
    setSelectedFileName,
  ] = useState("");

  const [
    isRestoreOpen,
    setIsRestoreOpen,
  ] = useState(false);

  const [
    isClearOpen,
    setIsClearOpen,
  ] = useState(false);

  const [message, setMessage] =
    useState<Message>(null);

  const applicationStorage =
    useMemo(
      () =>
        collectApplicationStorage(),
      [history, message],
    );

  const storageSize =
    useMemo(
      () =>
        new Blob([
          JSON.stringify(
            applicationStorage,
          ),
        ]).size,
      [applicationStorage],
    );

  const saveHistoryState = (
    nextHistory: BackupHistoryItem[],
  ) => {
    setHistory(nextHistory);
    saveHistory(nextHistory);
  };

  const addHistory = (
    backup: BackupFile,
  ) => {
    const nextHistory = [
      createHistoryItem(backup),
      ...history,
    ].slice(0, 25);

    saveHistoryState(nextHistory);
  };

  const makeManualBackup = () => {
    const backup =
      createBackup("Manual");

    downloadBackup(backup);
    addHistory(backup);

    setMessage({
      type: "success",
      text: "Backup downloaded successfully.",
    });
  };

  useEffect(() => {
    localStorage.setItem(
      AUTO_BACKUP_KEY,
      String(autoBackupEnabled),
    );

    if (!autoBackupEnabled) {
      return;
    }

    const lastBackup =
      localStorage.getItem(
        LAST_AUTO_BACKUP_KEY,
      );

    const lastTimestamp =
      lastBackup
        ? new Date(
            lastBackup,
          ).getTime()
        : 0;

    const oneDay =
      24 * 60 * 60 * 1000;

    if (
      Date.now() -
        lastTimestamp <
      oneDay
    ) {
      return;
    }

    const backup =
      createBackup("Automatic");

    const nextHistory = [
      createHistoryItem(backup),
      ...loadHistory(),
    ].slice(0, 25);

    saveHistory(nextHistory);
    setHistory(nextHistory);

    localStorage.setItem(
      LAST_AUTO_BACKUP_KEY,
      backup.createdAt,
    );
  }, [autoBackupEnabled]);

  const handleFile = async (
    file: File | undefined,
  ) => {
    if (!file) {
      return;
    }

    if (
      !file.name
        .toLowerCase()
        .endsWith(".json")
    ) {
      setMessage({
        type: "error",
        text: "Please choose a JSON backup file.",
      });
      return;
    }

    try {
      const backup =
        await readBackupFile(file);

      setSelectedBackup(backup);
      setSelectedFileName(
        file.name,
      );
      setIsRestoreOpen(true);
      setMessage(null);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "The backup could not be read.",
      });
    } finally {
      if (inputRef.current) {
        inputRef.current.value =
          "";
      }
    }
  };

  const confirmRestore = () => {
    if (!selectedBackup) {
      return;
    }

    const safetyBackup =
      createBackup("Automatic");

    const result =
      restoreBackup(
        selectedBackup,
      );

    const importedBackup = {
      ...selectedBackup,
      backupType:
        "Imported" as const,
      createdAt:
        new Date().toISOString(),
    };

    const nextHistory = [
      createHistoryItem(
        importedBackup,
      ),
      createHistoryItem(
        safetyBackup,
      ),
      ...history,
    ].slice(0, 25);

    saveHistoryState(nextHistory);

    setIsRestoreOpen(false);
    setSelectedBackup(null);

    setMessage({
      type: "success",
      text: `${result.restoredKeys} application data keys restored. Reloading the application…`,
    });

    window.setTimeout(() => {
      window.location.reload();
    }, 900);
  };

  const confirmClear = () => {
    const safetyBackup =
      createBackup("Automatic");

    downloadBackup(safetyBackup);
    addHistory(safetyBackup);

    const removed =
      clearApplicationData();

    setIsClearOpen(false);

    setMessage({
      type: "success",
      text: `${removed} application data keys cleared. A safety backup was downloaded.`,
    });

    window.setTimeout(() => {
      window.location.reload();
    }, 1100);
  };

  return (
    <main className="backup-page">
      <header className="backup-page-header">
        <div>
          <span>
            Data protection
          </span>

          <h1>
            Backup &amp; Restore
          </h1>

          <p>
            Export, restore, and
            protect the local data used
            by the ZAMZ Gaming admin
            application.
          </p>
        </div>

        <button
          type="button"
          className="backup-primary-button"
          onClick={makeManualBackup}
        >
          <Download size={18} />
          Download Backup
        </button>
      </header>

      {message && (
        <div
          className={`backup-message ${message.type}`}
        >
          {message.type ===
          "success" ? (
            <CheckCircle2
              size={18}
            />
          ) : (
            <AlertTriangle
              size={18}
            />
          )}

          <span>{message.text}</span>
        </div>
      )}

      <section className="backup-stat-grid">
        <article>
          <HardDrive size={20} />
          <div>
            <span>
              Application keys
            </span>
            <strong>
              {
                Object.keys(
                  applicationStorage,
                ).length
              }
            </strong>
          </div>
        </article>

        <article>
          <FileJson size={20} />
          <div>
            <span>
              Estimated size
            </span>
            <strong>
              {formatBytes(
                storageSize,
              )}
            </strong>
          </div>
        </article>

        <article>
          <History size={20} />
          <div>
            <span>
              Backup records
            </span>
            <strong>
              {history.length}
            </strong>
          </div>
        </article>

        <article>
          <ShieldCheck size={20} />
          <div>
            <span>
              Auto backup
            </span>
            <strong>
              {autoBackupEnabled
                ? "Enabled"
                : "Disabled"}
            </strong>
          </div>
        </article>
      </section>

      <section className="backup-action-grid">
        <article className="backup-action-card">
          <div className="backup-action-icon">
            <DatabaseBackup
              size={22}
            />
          </div>

          <div>
            <h2>Manual Backup</h2>
            <p>
              Download a complete JSON
              copy of the application
              data stored in this
              browser.
            </p>
          </div>

          <button
            type="button"
            onClick={
              makeManualBackup
            }
          >
            <Download size={16} />
            Create Backup
          </button>
        </article>

        <article className="backup-action-card">
          <div className="backup-action-icon">
            <ArchiveRestore
              size={22}
            />
          </div>

          <div>
            <h2>Restore Backup</h2>
            <p>
              Select a valid ZAMZ JSON
              backup. Current matching
              data will be replaced.
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(event) =>
              void handleFile(
                event.target
                  .files?.[0],
              )
            }
          />

          <button
            type="button"
            onClick={() =>
              inputRef.current?.click()
            }
          >
            <Upload size={16} />
            Choose Backup
          </button>
        </article>

        <article className="backup-action-card">
          <div className="backup-action-icon">
            <Clock3 size={22} />
          </div>

          <div>
            <h2>Automatic Backup</h2>
            <p>
              Record one automatic
              backup checkpoint every
              24 hours while this admin
              application is opened.
            </p>
          </div>

          <label className="backup-switch">
            <input
              type="checkbox"
              checked={
                autoBackupEnabled
              }
              onChange={(event) =>
                setAutoBackupEnabled(
                  event.target
                    .checked,
                )
              }
            />

            <span aria-hidden="true" />

            {autoBackupEnabled
              ? "Enabled"
              : "Disabled"}
          </label>
        </article>

        <article className="backup-action-card danger">
          <div className="backup-action-icon">
            <Trash2 size={22} />
          </div>

          <div>
            <h2>Reset Local Data</h2>
            <p>
              Download a safety backup,
              then clear the ZAMZ and
              GameHub data saved in
              this browser.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setIsClearOpen(true)
            }
          >
            <Trash2 size={16} />
            Reset Data
          </button>
        </article>
      </section>

      <section className="backup-history">
        <div className="backup-history-heading">
          <div>
            <span>Audit trail</span>
            <h2>Backup History</h2>
          </div>

          <button
            type="button"
            onClick={() => {
              saveHistoryState([]);
              setMessage({
                type: "success",
                text: "Backup history cleared. Application data was not changed.",
              });
            }}
            disabled={
              history.length === 0
            }
          >
            <RefreshCcw size={15} />
            Clear History
          </button>
        </div>

        {history.length === 0 ? (
          <div className="backup-history-empty">
            <DatabaseBackup
              size={30}
            />

            <strong>
              No backups recorded
            </strong>

            <p>
              Create your first manual
              backup to start the
              history.
            </p>
          </div>
        ) : (
          <div className="backup-history-table-wrapper">
            <table className="backup-history-table">
              <thead>
                <tr>
                  <th>File</th>
                  <th>Type</th>
                  <th>Created</th>
                  <th>Keys</th>
                  <th>Size</th>
                </tr>
              </thead>

              <tbody>
                {history.map(
                  (item) => (
                    <tr
                      key={item.id}
                    >
                      <td>
                        <div>
                          <FileJson
                            size={15}
                          />

                          <span>
                            {
                              item.fileName
                            }
                          </span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`backup-type ${item.type.toLowerCase()}`}
                        >
                          {item.type}
                        </span>
                      </td>

                      <td>
                        {formatDateTime(
                          item.createdAt,
                        )}
                      </td>

                      <td>
                        {item.keyCount}
                      </td>

                      <td>
                        {formatBytes(
                          item.sizeBytes,
                        )}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isRestoreOpen &&
        selectedBackup && (
          <div
            className="backup-modal-backdrop"
            onMouseDown={() =>
              setIsRestoreOpen(
                false,
              )
            }
          >
            <section
              className="backup-modal"
              role="dialog"
              aria-modal="true"
              onMouseDown={(
                event,
              ) =>
                event.stopPropagation()
              }
            >
              <ArchiveRestore
                size={28}
              />

              <h2>
                Restore this backup?
              </h2>

              <p>
                <strong>
                  {
                    selectedFileName
                  }
                </strong>
                <br />
                Created{" "}
                {formatDateTime(
                  selectedBackup.createdAt,
                )}
                <br />
                Contains{" "}
                {
                  Object.keys(
                    selectedBackup.storage,
                  ).length
                }{" "}
                application data keys.
              </p>

              <div className="backup-modal-warning">
                <AlertTriangle
                  size={17}
                />

                Current matching data
                will be overwritten. A
                safety checkpoint will
                be recorded first.
              </div>

              <footer>
                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setIsRestoreOpen(
                      false,
                    )
                  }
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="primary"
                  onClick={
                    confirmRestore
                  }
                >
                  Restore &amp; Reload
                </button>
              </footer>
            </section>
          </div>
        )}

      {isClearOpen && (
        <div
          className="backup-modal-backdrop"
          onMouseDown={() =>
            setIsClearOpen(false)
          }
        >
          <section
            className="backup-modal danger"
            role="dialog"
            aria-modal="true"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <Trash2 size={28} />

            <h2>
              Reset local data?
            </h2>

            <p>
              This removes ZAMZ and
              GameHub application data
              from this browser.
            </p>

            <div className="backup-modal-warning">
              <AlertTriangle
                size={17}
              />

              A safety backup will be
              downloaded before the
              reset.
            </div>

            <footer>
              <button
                type="button"
                className="secondary"
                onClick={() =>
                  setIsClearOpen(
                    false,
                  )
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="danger-button"
                onClick={
                  confirmClear
                }
              >
                Backup &amp; Reset
              </button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}

export default BackupRestorePage;
