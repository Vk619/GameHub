import "./LiveFloor.css";

import {
  useMemo,
  useState,
} from "react";

import {
  Search,
  Gamepad2,
  Monitor,
  Users,
  IndianRupee,
} from "lucide-react";

import SummaryCard from "../../components/SummaryCard/SummaryCard";
import StationCard from "../../components/StationCard/StationCard";
import StationSessionDialog from "../../components/StationSessionDialog/StationSessionDialog";
import ExtendSessionDialog from "../../components/ExtendSessionDialog/ExtendSessionDialog";
import ShopDialog from "../../components/ShopDialog/ShopDialog";
import CouponDialog from "../../components/CouponDialog/CouponDialog";
import ViewBillDialog from "../../components/ViewBillDialog/ViewBillDialog";

import {
  useStationContext,
} from "../../context/StationContext";

import {
  useStationSessionContext,
} from "../../context/StationSessionContext";

import {
  useShopOrderContext,
} from "../../context/ShopOrderContext";

import {
  stationCategories,
} from "../../data/stationCategories";

import type {
  GamingStationStatus,
} from "../../types/GamingStation";

import type {
  TimePackage,
} from "../../types/TimePackage";

import type {
  ShopOrderItem,
} from "../../types/ShopOrder";

type StationFilter =
  | "All"
  | GamingStationStatus;

function LiveFloor() {
  const {
    stations,
  } = useStationContext();

  const {
    sessions,
    startSession,
    endSession,
    extendSession,
    getActiveSessionByStationId,
  } = useStationSessionContext();

  const {
    createOrder,
    getOrdersBySessionId,
  } = useShopOrderContext();

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    filter,
    setFilter,
  ] =
    useState<StationFilter>(
      "All",
    );

  const [
    selectedStationId,
    setSelectedStationId,
  ] = useState<
    number | null
  >(null);

  const [
    extendStationId,
    setExtendStationId,
  ] = useState<
    number | null
  >(null);

  const [
    shopStationId,
    setShopStationId,
  ] = useState<
    number | null
  >(null);

  const [
    couponStationId,
    setCouponStationId,
  ] = useState<
    number | null
  >(null);

  /*
    View Bill dialog
  */
  const [
    billStationId,
    setBillStationId,
  ] = useState<
    number | null
  >(null);

  /*
    START SESSION DATA
  */

  const selectedStation =
    stations.find(
      (station) =>
        station.id ===
        selectedStationId,
    ) ?? null;

  const selectedCategory =
    selectedStation
      ? stationCategories.find(
          (category) =>
            category.id ===
            selectedStation.categoryId,
        ) ?? null
      : null;

  /*
    EXTEND DATA
  */

  const extendStation =
    stations.find(
      (station) =>
        station.id ===
        extendStationId,
    ) ?? null;

  const extendCategory =
    extendStation
      ? stationCategories.find(
          (category) =>
            category.id ===
            extendStation.categoryId,
        ) ?? null
      : null;

  const extendActiveSession =
    extendStation
      ? getActiveSessionByStationId(
          extendStation.id,
        ) ?? null
      : null;

  /*
    SHOP DATA
  */

  const shopStation =
    stations.find(
      (station) =>
        station.id ===
        shopStationId,
    ) ?? null;

  const shopActiveSession =
    shopStation
      ? getActiveSessionByStationId(
          shopStation.id,
        ) ?? null
      : null;

  /*
    COUPON DATA
  */

  const couponStation =
    stations.find(
      (station) =>
        station.id ===
        couponStationId,
    ) ?? null;

  const couponActiveSession =
    couponStation
      ? getActiveSessionByStationId(
          couponStation.id,
        ) ?? null
      : null;

  /*
    VIEW BILL DATA
  */

  const billStation =
    stations.find(
      (station) =>
        station.id ===
        billStationId,
    ) ?? null;

  const billActiveSession =
    billStation
      ? getActiveSessionByStationId(
          billStation.id,
        ) ?? null
      : null;

  const billOrders =
    billActiveSession
      ? getOrdersBySessionId(
          billActiveSession.id,
        )
      : [];

  /*
    ACTIVE STATIONS
  */

  const activeStations =
    useMemo(() => {
      return stations.filter(
        (station) =>
          station.active,
      );
    }, [stations]);

  /*
    SEARCH + FILTER
  */

  const filteredStations =
    useMemo(() => {
      const normalizedSearch =
        search
          .trim()
          .toLowerCase();

      return activeStations.filter(
        (station) => {
          const matchesSearch =
            station.name
              .toLowerCase()
              .includes(
                normalizedSearch,
              ) ||
            station.categoryName
              .toLowerCase()
              .includes(
                normalizedSearch,
              ) ||
            station.stationType
              .toLowerCase()
              .includes(
                normalizedSearch,
              ) ||
            station.customer
              .toLowerCase()
              .includes(
                normalizedSearch,
              );

          const matchesFilter =
            filter === "All" ||
            station.status ===
              filter;

          return (
            matchesSearch &&
            matchesFilter
          );
        },
      );
    }, [
      activeStations,
      search,
      filter,
    ]);

  /*
    SUMMARY VALUES
  */

  const inUseCount =
    activeStations.filter(
      (station) =>
        station.status ===
        "In Use",
    ).length;

  const availableCount =
    activeStations.filter(
      (station) =>
        station.status ===
        "Available",
    ).length;

  const totalCurrentBill =
    activeStations.reduce(
      (
        total,
        station,
      ) =>
        total +
        station.currentAmount,
      0,
    );

  const completedRevenue =
    useMemo(() => {
      return sessions
        .filter(
          (session) =>
            session.status ===
            "Completed",
        )
        .reduce(
          (
            total,
            session,
          ) =>
            total +
            session.totalAmount,
          0,
        );
    }, [sessions]);

  /*
    START SESSION
  */

  function handleOpenStartDialog(
    stationId: number,
  ) {
    setSelectedStationId(
      stationId,
    );
  }

  function handleStartSession(
    customer: string,
    selectedPackage: TimePackage,
  ) {
    if (!selectedStation) {
      return;
    }

    const result =
      startSession({
        stationId:
          selectedStation.id,

        customer,

        packageId:
          selectedPackage.id,

        packageName:
          selectedPackage.name,

        durationSeconds:
          selectedPackage.durationMinutes *
          60,

        gamingAmount:
          selectedPackage.price,
      });

    if (!result.success) {
      window.alert(
        result.message ??
          "Unable to start session.",
      );

      return;
    }

    setSelectedStationId(
      null,
    );
  }

  /*
    EXTEND SESSION
  */

  function handleOpenExtendDialog(
    stationId: number,
  ) {
    const activeSession =
      getActiveSessionByStationId(
        stationId,
      );

    if (!activeSession) {
      window.alert(
        "No active session was found for this station.",
      );

      return;
    }

    setExtendStationId(
      stationId,
    );
  }

  function handleExtendSession(
    selectedPackage: TimePackage,
  ) {
    if (!extendStation) {
      return;
    }

    const result =
      extendSession({
        stationId:
          extendStation.id,

        additionalSeconds:
          selectedPackage.durationMinutes *
          60,

        additionalAmount:
          selectedPackage.price,
      });

    if (!result.success) {
      window.alert(
        result.message ??
          "Unable to extend session.",
      );

      return;
    }

    setExtendStationId(
      null,
    );
  }

  /*
    SHOP
  */

  function handleOpenShop(
    stationId: number,
  ) {
    const activeSession =
      getActiveSessionByStationId(
        stationId,
      );

    if (!activeSession) {
      window.alert(
        "No active session was found for this station.",
      );

      return;
    }

    setShopStationId(
      stationId,
    );
  }

  function handleAddShopToBill(
    items: ShopOrderItem[],
    _totalAmount: number,
  ) {
    if (
      !shopStation ||
      !shopActiveSession
    ) {
      return;
    }

    const orderResult =
      createOrder({
        stationId:
          shopStation.id,

        items,
      });

    if (!orderResult.success) {
      window.alert(
        orderResult.message ??
          "Unable to create the shop order.",
      );

      return;
    }

    setShopStationId(
      null,
    );
  }

  /*
    COUPON
  */

  function handleOpenCoupon(
    stationId: number,
  ) {
    const activeSession =
      getActiveSessionByStationId(
        stationId,
      );

    if (!activeSession) {
      window.alert(
        "No active session was found for this station.",
      );

      return;
    }

    setCouponStationId(
      stationId,
    );
  }

  /*
    VIEW BILL
  */

  function handleOpenViewBill(
    stationId: number,
  ) {
    const activeSession =
      getActiveSessionByStationId(
        stationId,
      );

    if (!activeSession) {
      window.alert(
        "No active session was found for this station.",
      );

      return;
    }

    setBillStationId(
      stationId,
    );
  }

  /*
    END SESSION
  */

  function handleEnd(
    stationId: number,
  ) {
    const station =
      stations.find(
        (item) =>
          item.id ===
          stationId,
      );

    if (!station) {
      return;
    }

    const confirmed =
      window.confirm(
        `End the current session on ${station.name}?`,
      );

    if (!confirmed) {
      return;
    }

    const endedSession =
      endSession(
        stationId,
      );

    if (!endedSession) {
      window.alert(
        "No active session was found.",
      );
    }
  }

  return (
    <div className="live-floor">
      {/* PAGE HEADER */}

      <div className="live-top">
        <div className="live-heading">
          <span className="live-eyebrow">
            GAMING STATIONS
          </span>

          <h1>
            Live Floor
          </h1>

          <p>
            Monitor PCs, consoles,
            simulators and arcade
            stations in real time.
          </p>
        </div>

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search station, type or customer..."
            value={search}
            onChange={(
              event,
            ) =>
              setSearch(
                event.target.value,
              )
            }
          />
        </div>
      </div>

      {/* SUMMARY */}

      <div className="summary-grid">
        <SummaryCard
          icon={
            <Gamepad2 size={28} />
          }
          title="Total Stations"
          value={
            activeStations.length
          }
        />

        <SummaryCard
          icon={
            <Monitor size={28} />
          }
          title="In Use"
          value={
            inUseCount
          }
        />

        <SummaryCard
          icon={
            <Users size={28} />
          }
          title="Available"
          value={
            availableCount
          }
        />

        <SummaryCard
          icon={
            <IndianRupee
              size={28}
            />
          }
          title="Completed Revenue"
          value={`₹${completedRevenue}`}
        />
      </div>

      {/* FILTERS */}

      <div className="live-controls">
        <div className="filter-row">
          {[
            "All",
            "In Use",
            "Available",
            "Offline",
            "Maintenance",
          ].map(
            (status) => (
              <button
                type="button"
                key={status}
                className={
                  filter ===
                  status
                    ? "active-filter"
                    : ""
                }
                onClick={() =>
                  setFilter(
                    status as StationFilter,
                  )
                }
              >
                {status}
              </button>
            ),
          )}
        </div>

        <div className="live-result-count">
          Showing{" "}
          <strong>
            {
              filteredStations.length
            }
          </strong>{" "}
          station
          {filteredStations.length ===
          1
            ? ""
            : "s"}

          {" · "}

          Current bills ₹
          {
            totalCurrentBill
          }
        </div>
      </div>

      {/* STATIONS */}

      {filteredStations.length ===
      0 ? (
        <div className="live-empty">
          <Gamepad2 size={38} />

          <h3>
            No stations found
          </h3>

          <p>
            Try changing the
            search or filter.
          </p>
        </div>
      ) : (
        <div className="pc-grid">
          {filteredStations.map(
            (station) => (
              <div
                key={station.id}
                className="pc-grid-item"
              >
                <StationCard
                  station={station}
                  onStart={
                    handleOpenStartDialog
                  }
                  onExtend={
                    handleOpenExtendDialog
                  }
                  onShop={
                    handleOpenShop
                  }
                  onCoupon={
                    handleOpenCoupon
                  }
                  onViewBill={
                    handleOpenViewBill
                  }
                  onEnd={
                    handleEnd
                  }
                />
              </div>
            ),
          )}
        </div>
      )}

      {/* START SESSION DIALOG */}

      {selectedStation &&
        selectedCategory && (
          <StationSessionDialog
            station={
              selectedStation
            }
            category={
              selectedCategory
            }
            onClose={() =>
              setSelectedStationId(
                null,
              )
            }
            onStart={
              handleStartSession
            }
          />
        )}

      {/* EXTEND SESSION DIALOG */}

      {extendStation &&
        extendCategory &&
        extendActiveSession && (
          <ExtendSessionDialog
            station={
              extendStation
            }
            category={
              extendCategory
            }
            session={
              extendActiveSession
            }
            onClose={() =>
              setExtendStationId(
                null,
              )
            }
            onExtend={
              handleExtendSession
            }
          />
        )}

      {/* SHOP DIALOG */}

      {shopStation &&
        shopActiveSession && (
          <ShopDialog
            stationName={
              shopStation.name
            }
            customer={
              shopActiveSession.customer
            }
            onClose={() =>
              setShopStationId(
                null,
              )
            }
            onAddToSession={
              handleAddShopToBill
            }
          />
        )}

      {/* COUPON DIALOG */}

      {couponStation &&
        couponActiveSession && (
          <CouponDialog
            station={
              couponStation
            }
            session={
              couponActiveSession
            }
            onClose={() =>
              setCouponStationId(
                null,
              )
            }
          />
        )}

      {/* VIEW BILL DIALOG */}

      {billStation &&
        billActiveSession && (
          <ViewBillDialog
            station={
              billStation
            }
            session={
              billActiveSession
            }
            orders={
              billOrders
            }
            onClose={() =>
              setBillStationId(
                null,
              )
            }
          />
        )}
    </div>
  );
}

export default LiveFloor;