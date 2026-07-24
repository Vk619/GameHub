import { useEffect, useState } from "react";
import type { Pc } from "../types/Pc";

export function useSessionTimer(initialPcs: Pc[]) {
  const [pcs, setPcs] = useState<Pc[]>(initialPcs);

  useEffect(() => {
    const interval = setInterval(() => {
      setPcs((previousPcs) =>
        previousPcs.map((pc) => {
          if (pc.status === "Online" && pc.remainingSeconds > 0) {
            return {
              ...pc,
              remainingSeconds: pc.remainingSeconds - 1,
            };
          }

          return pc;
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return { pcs, setPcs };
}