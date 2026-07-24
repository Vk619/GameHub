export type PcStatus = "Online" | "Offline";

export interface Pc {
  id: number;
  name: string;
  customer: string;
  status: PcStatus;

  // Remaining session time in seconds
  remainingSeconds: number;

  game: string;
  gpu: string;
  amount: number;
}