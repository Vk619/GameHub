import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import type { Pc } from "../types/Pc";
import type { Session } from "../types/Session";

import { pcs as initialPcs } from "../data/pcs";

export interface StartSessionInput {
  pcId: number;
  customer: string;
  packageName: string;
  durationSeconds: number;
  amount: number;
  bookingId?: number;
}

interface PcContextType {
  pcs: Pc[];
  sessions: Session[];

  setPcs: Dispatch<
    SetStateAction<Pc[]>
  >;

  startSession: (
    input: StartSessionInput,
  ) => void;

  endSession: (
    pcId: number,
  ) => Session | null;
}

const PC_STORAGE_KEY =
  "zamz-pcs";

const SESSION_STORAGE_KEY =
  "zamz-sessions";

const PcContext =
  createContext<
    PcContextType | undefined
  >(undefined);

interface PcProviderProps {
  children: ReactNode;
}

function loadSessions(): Session[] {
  try {
    const saved =
      localStorage.getItem(
        SESSION_STORAGE_KEY,
      );

    if (!saved) {
      return [];
    }

    const parsed =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map(
      (session) => ({
        ...session,

        startedAt:
          new Date(
            session.startedAt,
          ),

        expectedEndAt:
          new Date(
            session.expectedEndAt,
          ),

        endedAt:
          session.endedAt
            ? new Date(
                session.endedAt,
              )
            : null,
      }),
    );
  } catch (error) {
    console.error(
      "Failed to load sessions:",
      error,
    );

    return [];
  }
}

function loadPcs(): Pc[] {
  try {
    const saved =
      localStorage.getItem(
        PC_STORAGE_KEY,
      );

    if (!saved) {
      return initialPcs;
    }

    const parsed =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return initialPcs;
    }

    return parsed;
  } catch (error) {
    console.error(
      "Failed to load PCs:",
      error,
    );

    return initialPcs;
  }
}

export function PcProvider({
  children,
}: PcProviderProps) {
  const [pcs, setPcs] =
    useState<Pc[]>(loadPcs);

  const [sessions, setSessions] =
    useState<Session[]>(
      loadSessions,
    );

  /*
    Persist PC state.
  */
  useEffect(() => {
    localStorage.setItem(
      PC_STORAGE_KEY,
      JSON.stringify(pcs),
    );
  }, [pcs]);

  /*
    Persist session history.
  */
  useEffect(() => {
    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(sessions),
    );
  }, [sessions]);

  /*
    TIMER + AUTOMATIC EXPIRY

    Every second:

    1. Find every active session.
    2. Calculate remaining time from expectedEndAt.
    3. Update the PC countdown.
    4. If remaining time reaches 0:
       - Complete the session.
       - Make the PC available.
  */
  useEffect(() => {
    function updateTimers() {
      const now = Date.now();

      /*
        First find sessions whose
        expected end time has passed.
      */
      const expiredSessions =
        sessions.filter(
          (session) =>
            session.status ===
              "Active" &&
            session.expectedEndAt.getTime() <=
              now,
        );

      const expiredSessionIds =
        new Set(
          expiredSessions.map(
            (session) =>
              session.id,
          ),
        );

      const expiredPcIds =
        new Set(
          expiredSessions.map(
            (session) =>
              session.pcId,
          ),
        );

      /*
        Complete expired sessions.
      */
      if (
        expiredSessionIds.size > 0
      ) {
        setSessions(
          (currentSessions) =>
            currentSessions.map(
              (session) => {
                if (
                  !expiredSessionIds.has(
                    session.id,
                  )
                ) {
                  return session;
                }

                return {
                  ...session,

                  status:
                    "Completed",

                  /*
                    For automatic expiry,
                    use expectedEndAt as
                    the actual end time.
                  */
                  endedAt:
                    session.expectedEndAt,
                };
              },
            ),
        );
      }

      /*
        Update PC timers and release
        expired PCs.
      */
      setPcs((currentPcs) =>
        currentPcs.map((pc) => {
          /*
            Session expired.
          */
          if (
            expiredPcIds.has(
              pc.id,
            )
          ) {
            return {
              ...pc,

              customer: "",

              status: "Offline",

              remainingSeconds: 0,

              amount: 0,

              game: "",
            };
          }

          if (
            pc.status !==
            "Online"
          ) {
            return pc;
          }

          const activeSession =
            sessions.find(
              (session) =>
                session.pcId ===
                  pc.id &&
                session.status ===
                  "Active",
            );

          if (!activeSession) {
            return pc;
          }

          const remainingMilliseconds =
            activeSession.expectedEndAt.getTime() -
            now;

          const remainingSeconds =
            Math.max(
              0,
              Math.ceil(
                remainingMilliseconds /
                  1000,
              ),
            );

          if (
            pc.remainingSeconds ===
            remainingSeconds
          ) {
            return pc;
          }

          return {
            ...pc,
            remainingSeconds,
          };
        }),
      );
    }

    /*
      Run immediately.

      This handles sessions that expired
      while the browser was closed.
    */
    updateTimers();

    const intervalId =
      window.setInterval(
        updateTimers,
        1000,
      );

    return () => {
      window.clearInterval(
        intervalId,
      );
    };
  }, [sessions]);

  function startSession({
    pcId,
    customer,
    packageName,
    durationSeconds,
    amount,
    bookingId,
  }: StartSessionInput) {
    const selectedPc =
      pcs.find(
        (pc) =>
          pc.id === pcId,
      );

    if (!selectedPc) {
      return;
    }

    /*
      Prevent accidentally starting
      another session on an occupied PC.
    */
    if (
      selectedPc.status ===
      "Online"
    ) {
      return;
    }

    const startedAt =
      new Date();

    const expectedEndAt =
      new Date(
        startedAt.getTime() +
          durationSeconds *
            1000,
      );

    const newSession: Session = {
      id: Date.now(),

      pcId:
        selectedPc.id,

      pcName:
        selectedPc.name,

      customer,

      packageName,

      durationSeconds,

      amount,

      status: "Active",

      startedAt,

      expectedEndAt,

      endedAt: null,

      bookingId,
    };

    setSessions(
      (currentSessions) => [
        ...currentSessions,
        newSession,
      ],
    );

    setPcs((currentPcs) =>
      currentPcs.map(
        (pc) => {
          if (
            pc.id !== pcId
          ) {
            return pc;
          }

          return {
            ...pc,

            customer,

            status:
              "Online",

            remainingSeconds:
              durationSeconds,

            amount,

            game: "",
          };
        },
      ),
    );
  }

  function endSession(
    pcId: number,
  ): Session | null {
    const activeSession =
      sessions.find(
        (session) =>
          session.pcId ===
            pcId &&
          session.status ===
            "Active",
      ) ?? null;

    if (!activeSession) {
      return null;
    }

    const endedAt =
      new Date();

    setSessions(
      (currentSessions) =>
        currentSessions.map(
          (session) => {
            if (
              session.id !==
              activeSession.id
            ) {
              return session;
            }

            return {
              ...session,

              status:
                "Completed",

              endedAt,
            };
          },
        ),
    );

    setPcs(
      (currentPcs) =>
        currentPcs.map(
          (pc) => {
            if (
              pc.id !==
              pcId
            ) {
              return pc;
            }

            return {
              ...pc,

              customer: "",

              status:
                "Offline",

              remainingSeconds: 0,

              amount: 0,

              game: "",
            };
          },
        ),
    );

    return activeSession;
  }

  return (
    <PcContext.Provider
      value={{
        pcs,
        sessions,
        setPcs,
        startSession,
        endSession,
      }}
    >
      {children}
    </PcContext.Provider>
  );
}

export function usePcContext():
  PcContextType {
  const context =
    useContext(PcContext);

  if (
    context === undefined
  ) {
    throw new Error(
      "usePcContext must be used inside PcProvider",
    );
  }

  return context;
}