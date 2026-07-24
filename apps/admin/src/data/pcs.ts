import type { Pc } from "../types/Pc";

export const pcs: Pc[] = [
  {
    id: 1,
    name: "PC-01",
    customer: "Rahul",
    status: "Online",
    remainingSeconds: 4835, // 01:20:35
    game: "Valorant",
    gpu: "RTX 4060",
    amount: 240,
  },
  {
    id: 2,
    name: "PC-02",
    customer: "",
    status: "Offline",
    remainingSeconds: 0,
    game: "",
    gpu: "RTX 3060",
    amount: 0,
  },
  {
    id: 3,
    name: "PC-03",
    customer: "Ajay",
    status: "Online",
    remainingSeconds: 2538, // 00:42:18
    game: "Counter Strike 2",
    gpu: "RTX 4070",
    amount: 180,
  },
  {
    id: 4,
    name: "PC-04",
    customer: "Vamshi",
    status: "Online",
    remainingSeconds: 8110, // 02:15:10
    game: "EA FC 26",
    gpu: "RTX 4060 Ti",
    amount: 320,
  },
];