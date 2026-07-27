export type GamingStationStatus =
  | "Available"
  | "In Use"
  | "Offline"
  | "Maintenance";

export interface GamingStation {
  id: number;

  name: string;

  categoryId: number;

  categoryName: string;

  stationType:
    | "PC"
    | "PS5"
    | "Xbox"
    | "Car Simulator"
    | "RC Racing"
    | "Arcade";

  controlMode:
    | "DesktopClient"
    | "Manual";

  status: GamingStationStatus;

  customer: string;

  remainingSeconds: number;

  currentAmount: number;

  game?: string;

  gpu?: string;

  active: boolean;
}