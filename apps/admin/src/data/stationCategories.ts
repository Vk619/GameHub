import type { StationCategory } from "../types/StationCategory";

export const stationCategories: StationCategory[] = [
  {
    id: 1,
    name: "Premium PC",
    stationType: "PC",
    controlMode: "DesktopClient",
    description: "High-performance gaming PC",
    active: true,

    timePackages: [
      {
        id: 101,
        name: "1 Hour",
        durationMinutes: 60,
        price: 80,
        active: true,
      },
      {
        id: 102,
        name: "2 Hours",
        durationMinutes: 120,
        price: 150,
        active: true,
      },
      {
        id: 103,
        name: "5 Hours",
        durationMinutes: 300,
        price: 350,
        active: true,
      },
    ],
  },

  {
    id: 2,
    name: "Standard PS5",
    stationType: "PS5",
    controlMode: "Manual",
    description: "Standard PlayStation 5 setup",
    active: true,

    timePackages: [
      {
        id: 201,
        name: "30 Minutes",
        durationMinutes: 30,
        price: 100,
        active: true,
      },
      {
        id: 202,
        name: "1 Hour",
        durationMinutes: 60,
        price: 180,
        active: true,
      },
      {
        id: 203,
        name: "2 Hours",
        durationMinutes: 120,
        price: 320,
        active: true,
      },
    ],
  },

  {
    id: 3,
    name: "Private PS5",
    stationType: "PS5",
    controlMode: "Manual",
    description: "Private premium PS5 gaming setup",
    active: true,

    timePackages: [
      {
        id: 301,
        name: "1 Hour",
        durationMinutes: 60,
        price: 300,
        active: true,
      },
      {
        id: 302,
        name: "2 Hours",
        durationMinutes: 120,
        price: 550,
        active: true,
      },
      {
        id: 303,
        name: "3 Hours",
        durationMinutes: 180,
        price: 750,
        active: true,
      },
    ],
  },

  {
    id: 4,
    name: "Car Simulator",
    stationType: "Car Simulator",
    controlMode: "Manual",
    description: "Racing simulator setup",
    active: true,

    timePackages: [
      {
        id: 401,
        name: "30 Minutes",
        durationMinutes: 30,
        price: 150,
        active: true,
      },
      {
        id: 402,
        name: "1 Hour",
        durationMinutes: 60,
        price: 250,
        active: true,
      },
    ],
  },

  {
    id: 5,
    name: "RC Racing",
    stationType: "RC Racing",
    controlMode: "Manual",
    description: "Remote-control racing experience",
    active: true,

    timePackages: [
      {
        id: 501,
        name: "15 Minutes",
        durationMinutes: 15,
        price: 100,
        active: true,
      },
      {
        id: 502,
        name: "30 Minutes",
        durationMinutes: 30,
        price: 180,
        active: true,
      },
    ],
  },

  {
    id: 6,
    name: "Arcade",
    stationType: "Arcade",
    controlMode: "Manual",
    description: "Offline arcade gaming machine",
    active: true,

    timePackages: [
      {
        id: 601,
        name: "30 Minutes",
        durationMinutes: 30,
        price: 100,
        active: true,
      },
      {
        id: 602,
        name: "1 Hour",
        durationMinutes: 60,
        price: 180,
        active: true,
      },
    ],
  },
];