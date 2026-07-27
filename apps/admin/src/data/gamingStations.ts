import type { GamingStation } from "../types/GamingStation";

export const gamingStations: GamingStation[] = [
  {
    id: 1,
    name: "PC-01",

    categoryId: 1,
    categoryName: "Premium PC",

    stationType: "PC",
    controlMode: "DesktopClient",

    status: "Available",

    customer: "",
    remainingSeconds: 0,
    currentAmount: 0,

    game: "",
    gpu: "RTX 4060",

    active: true,
  },

  {
    id: 2,
    name: "PC-02",

    categoryId: 1,
    categoryName: "Premium PC",

    stationType: "PC",
    controlMode: "DesktopClient",

    status: "Available",

    customer: "",
    remainingSeconds: 0,
    currentAmount: 0,

    game: "",
    gpu: "RTX 4060",

    active: true,
  },

  {
    id: 3,
    name: "PS5-01",

    categoryId: 2,
    categoryName: "Standard PS5",

    stationType: "PS5",
    controlMode: "Manual",

    status: "Available",

    customer: "",
    remainingSeconds: 0,
    currentAmount: 0,

    active: true,
  },

  {
    id: 4,
    name: "PS5-02",

    categoryId: 2,
    categoryName: "Standard PS5",

    stationType: "PS5",
    controlMode: "Manual",

    status: "Available",

    customer: "",
    remainingSeconds: 0,
    currentAmount: 0,

    active: true,
  },

  {
    id: 5,
    name: "PS5-04",

    categoryId: 3,
    categoryName: "Private PS5",

    stationType: "PS5",
    controlMode: "Manual",

    status: "Available",

    customer: "",
    remainingSeconds: 0,
    currentAmount: 0,

    active: true,
  },

  {
    id: 6,
    name: "PS5-05",

    categoryId: 3,
    categoryName: "Private PS5",

    stationType: "PS5",
    controlMode: "Manual",

    status: "Available",

    customer: "",
    remainingSeconds: 0,
    currentAmount: 0,

    active: true,
  },

  {
    id: 7,
    name: "SIM-01",

    categoryId: 4,
    categoryName: "Car Simulator",

    stationType: "Car Simulator",
    controlMode: "Manual",

    status: "Available",

    customer: "",
    remainingSeconds: 0,
    currentAmount: 0,

    active: true,
  },

  {
    id: 8,
    name: "RC-01",

    categoryId: 5,
    categoryName: "RC Racing",

    stationType: "RC Racing",
    controlMode: "Manual",

    status: "Available",

    customer: "",
    remainingSeconds: 0,
    currentAmount: 0,

    active: true,
  },

  {
    id: 9,
    name: "ARCADE-01",

    categoryId: 6,
    categoryName: "Arcade",

    stationType: "Arcade",
    controlMode: "Manual",

    status: "Available",

    customer: "",
    remainingSeconds: 0,
    currentAmount: 0,

    active: true,
  },
];