import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  ShopOrder,
  ShopOrderItem,
} from "../types/ShopOrder";

import {
  useStationContext,
} from "./StationContext";

import {
  useStationSessionContext,
} from "./StationSessionContext";

interface CreateShopOrderInput {
  stationId: number;
  items: ShopOrderItem[];
}

interface ShopOrderContextType {
  orders: ShopOrder[];

  createOrder: (
    input: CreateShopOrderInput,
  ) => {
    success: boolean;
    message?: string;
    order?: ShopOrder;
  };

  getOrdersBySessionId: (
    sessionId: number,
  ) => ShopOrder[];

  getOrdersByStationId: (
    stationId: number,
  ) => ShopOrder[];
}

const STORAGE_KEY =
  "zamz-shop-orders";

const ShopOrderContext =
  createContext<
    ShopOrderContextType | undefined
  >(undefined);

interface ShopOrderProviderProps {
  children: ReactNode;
}

function loadOrders(): ShopOrder[] {
  try {
    const saved =
      localStorage.getItem(
        STORAGE_KEY,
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
      (order) => ({
        ...order,

        createdAt:
          new Date(
            order.createdAt,
          ),
      }),
    );
  } catch (error) {
    console.error(
      "Failed to load shop orders:",
      error,
    );

    return [];
  }
}

export function ShopOrderProvider({
  children,
}: ShopOrderProviderProps) {
  const {
    stations,
  } = useStationContext();

  const {
    getActiveSessionByStationId,
    addShopAmountToSession,
  } = useStationSessionContext();

  const [
    orders,
    setOrders,
  ] = useState<ShopOrder[]>(
    loadOrders,
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        orders,
      ),
    );
  }, [orders]);

  function createOrder(
    input: CreateShopOrderInput,
  ) {
    const station =
      stations.find(
        (item) =>
          item.id ===
          input.stationId,
      );

    if (!station) {
      return {
        success: false,

        message:
          "Gaming station could not be found.",
      };
    }

    const activeSession =
      getActiveSessionByStationId(
        input.stationId,
      );

    if (!activeSession) {
      return {
        success: false,

        message:
          "No active session was found for this station.",
      };
    }

    if (
      input.items.length === 0
    ) {
      return {
        success: false,

        message:
          "Please add at least one product.",
      };
    }

    const subtotal =
      input.items.reduce(
        (
          total,
          item,
        ) =>
          total +
          item.totalPrice,
        0,
      );

    if (subtotal <= 0) {
      return {
        success: false,

        message:
          "The shop order total must be greater than zero.",
      };
    }

    /*
      Update the active session bill
      before saving the order.

      This ensures that an order is not
      saved when its amount cannot be
      added to the session.
    */
    const sessionResult =
      addShopAmountToSession(
        station.id,
        subtotal,
      );

    if (!sessionResult.success) {
      return {
        success: false,

        message:
          sessionResult.message ??
          "Unable to update the active session bill.",
      };
    }

    const newOrder:
      ShopOrder = {
        id: Date.now(),

        sessionId:
          activeSession.id,

        stationId:
          station.id,

        stationName:
          station.name,

        customer:
          activeSession.customer,

        items:
          input.items,

        subtotal,

        discountAmount: 0,

        totalAmount:
          subtotal,

        createdAt:
          new Date(),
      };

    setOrders(
      (currentOrders) => [
        ...currentOrders,
        newOrder,
      ],
    );

    return {
      success: true,

      order:
        newOrder,
    };
  }

  function getOrdersBySessionId(
    sessionId: number,
  ) {
    return orders.filter(
      (order) =>
        order.sessionId ===
        sessionId,
    );
  }

  function getOrdersByStationId(
    stationId: number,
  ) {
    return orders.filter(
      (order) =>
        order.stationId ===
        stationId,
    );
  }

  const value =
    useMemo(
      () => ({
        orders,

        createOrder,

        getOrdersBySessionId,

        getOrdersByStationId,
      }),
      [orders],
    );

  return (
    <ShopOrderContext.Provider
      value={value}
    >
      {children}
    </ShopOrderContext.Provider>
  );
}

export function useShopOrderContext():
  ShopOrderContextType {
  const context =
    useContext(
      ShopOrderContext,
    );

  if (!context) {
    throw new Error(
      "useShopOrderContext must be used inside ShopOrderProvider",
    );
  }

  return context;
}