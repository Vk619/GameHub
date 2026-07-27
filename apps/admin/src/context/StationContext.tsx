import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  GamingStation,
  GamingStationStatus,
} from "../types/GamingStation";

import {
  gamingStations as initialGamingStations,
} from "../data/gamingStations";

interface StationContextType {
  stations: GamingStation[];

  getStationById: (
    stationId: number,
  ) => GamingStation | undefined;

  updateStationStatus: (
    stationId: number,
    status: GamingStationStatus,
  ) => void;

  updateStationSessionState: (
    stationId: number,
    data: {
      customer: string;
      remainingSeconds: number;
      currentAmount: number;
      status: GamingStationStatus;
    },
  ) => void;

  clearStationSession: (
    stationId: number,
  ) => void;

  addStation: (
    station: Omit<
      GamingStation,
      "id"
    >,
  ) => GamingStation;

  updateStation: (
    stationId: number,
    updates: Partial<
      Omit<
        GamingStation,
        "id"
      >
    >,
  ) => void;

  disableStation: (
    stationId: number,
  ) => void;
}

const STORAGE_KEY =
  "zamz-gaming-stations";

const StationContext =
  createContext<
    StationContextType | undefined
  >(undefined);

interface StationProviderProps {
  children: ReactNode;
}

function loadStations():
  GamingStation[] {
  try {
    const saved =
      localStorage.getItem(
        STORAGE_KEY,
      );

    if (!saved) {
      return initialGamingStations;
    }

    const parsed =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return initialGamingStations;
    }

    return parsed;
  } catch (error) {
    console.error(
      "Failed to load gaming stations:",
      error,
    );

    return initialGamingStations;
  }
}

export function StationProvider({
  children,
}: StationProviderProps) {
  const [
    stations,
    setStations,
  ] = useState<
    GamingStation[]
  >(loadStations);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(stations),
    );
  }, [stations]);

  function getStationById(
    stationId: number,
  ) {
    return stations.find(
      (station) =>
        station.id === stationId,
    );
  }

  function updateStationStatus(
    stationId: number,
    status: GamingStationStatus,
  ) {
    setStations(
      (currentStations) =>
        currentStations.map(
          (station) =>
            station.id ===
            stationId
              ? {
                  ...station,
                  status,
                }
              : station,
        ),
    );
  }

  function updateStationSessionState(
    stationId: number,
    data: {
      customer: string;
      remainingSeconds: number;
      currentAmount: number;
      status: GamingStationStatus;
    },
  ) {
    setStations(
      (currentStations) =>
        currentStations.map(
          (station) =>
            station.id ===
            stationId
              ? {
                  ...station,
                  customer:
                    data.customer,
                  remainingSeconds:
                    data.remainingSeconds,
                  currentAmount:
                    data.currentAmount,
                  status:
                    data.status,
                }
              : station,
        ),
    );
  }

  function clearStationSession(
    stationId: number,
  ) {
    setStations(
      (currentStations) =>
        currentStations.map(
          (station) =>
            station.id ===
            stationId
              ? {
                  ...station,
                  customer: "",
                  remainingSeconds: 0,
                  currentAmount: 0,
                  status:
                    "Available",
                }
              : station,
        ),
    );
  }

  function addStation(
    station: Omit<
      GamingStation,
      "id"
    >,
  ): GamingStation {
    const newStation:
      GamingStation = {
        ...station,
        id: Date.now(),
      };

    setStations(
      (currentStations) => [
        ...currentStations,
        newStation,
      ],
    );

    return newStation;
  }

  function updateStation(
    stationId: number,
    updates: Partial<
      Omit<
        GamingStation,
        "id"
      >
    >,
  ) {
    setStations(
      (currentStations) =>
        currentStations.map(
          (station) =>
            station.id ===
            stationId
              ? {
                  ...station,
                  ...updates,
                }
              : station,
        ),
    );
  }

  function disableStation(
    stationId: number,
  ) {
    setStations(
      (currentStations) =>
        currentStations.map(
          (station) =>
            station.id ===
            stationId
              ? {
                  ...station,
                  active: false,
                  status:
                    "Offline",
                }
              : station,
        ),
    );
  }

  const value =
    useMemo(
      () => ({
        stations,
        getStationById,
        updateStationStatus,
        updateStationSessionState,
        clearStationSession,
        addStation,
        updateStation,
        disableStation,
      }),
      [stations],
    );

  return (
    <StationContext.Provider
      value={value}
    >
      {children}
    </StationContext.Provider>
  );
}

export function useStationContext():
  StationContextType {
  const context =
    useContext(
      StationContext,
    );

  if (!context) {
    throw new Error(
      "useStationContext must be used inside StationProvider",
    );
  }

  return context;
}