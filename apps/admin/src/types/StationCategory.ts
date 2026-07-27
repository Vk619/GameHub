import type { TimePackage } from "./TimePackage";

export type StationType =
  | "PC"
  | "PS5"
  | "Xbox"
  | "Car Simulator"
  | "RC Racing"
  | "Arcade";

export type ControlMode =
  | "DesktopClient"
  | "Manual";

export interface StationCategory {
  id: number;

  name: string;

  stationType: StationType;

  controlMode: ControlMode;

  description?: string;

  timePackages: TimePackage[];

  active: boolean;
}