import { AlertTriangle, Clock3, TimerReset } from "lucide-react";
import "./SessionsEndingSoon.css";

export interface EndingSoonSession {
  id: number;
  systemName: string;
  customer: string;
  packageName: string;
  expectedEndAt: Date;
  remainingSeconds: number;
}

interface SessionsEndingSoonProps {
  sessions: EndingSoonSession[];
}

type RemainingTone = "critical" | "warning" | "soon";

function getRemainingTone(remainingSeconds: number): RemainingTone {
  if (remainingSeconds <= 5 * 60) return "critical";
  if (remainingSeconds <= 10 * 60) return "warning";
  return "soon";
}

function formatRemainingTime(remainingSeconds: number): string {
  const safeSeconds = Math.max(0, remainingSeconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

function formatExpectedEndTime(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function SessionsEndingSoon({ sessions }: SessionsEndingSoonProps) {
  return (
    <section
      className="sessions-ending-soon dashboard-panel"
      aria-labelledby="sessions-ending-soon-title"
    >
      <div className="dashboard-panel-header">
        <div>
          <h2 id="sessions-ending-soon-title">Sessions Ending Soon</h2>
          <p>Active sessions with 30 minutes or less remaining.</p>
        </div>
        <TimerReset size={22} />
      </div>

      {sessions.length === 0 ? (
        <div className="sessions-ending-soon-empty">
          <Clock3 size={24} />
          <div>
            <strong>No sessions ending soon</strong>
            <span>
              Active sessions will appear here when they have 30 minutes remaining.
            </span>
          </div>
        </div>
      ) : (
        <div className="sessions-ending-soon-list">
          {sessions.map((session) => {
            const tone = getRemainingTone(session.remainingSeconds);

            return (
              <article
                className={`sessions-ending-soon-item ${tone}`}
                key={session.id}
              >
                <div className="sessions-ending-soon-system">
                  <span className={`sessions-ending-soon-icon ${tone}`}>
                    <AlertTriangle size={18} />
                  </span>
                  <div>
                    <strong>{session.systemName}</strong>
                    <span>{session.customer}</span>
                  </div>
                </div>

                <div className="sessions-ending-soon-package">
                  <span>Package</span>
                  <strong>{session.packageName}</strong>
                </div>

                <div className="sessions-ending-soon-end-time">
                  <span>Ends at</span>
                  <strong>{formatExpectedEndTime(session.expectedEndAt)}</strong>
                </div>

                <div className={`sessions-ending-soon-countdown ${tone}`}>
                  <span>Remaining</span>
                  <strong>{formatRemainingTime(session.remainingSeconds)}</strong>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default SessionsEndingSoon;
