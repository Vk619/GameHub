import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";

import "./styles/globals.css";

import { PcProvider } from "./context/PcContext";
import { StationProvider } from "./context/StationContext";
import { StationSessionProvider } from "./context/StationSessionContext";
import { ShopProvider } from "./context/ShopContext";
import { ShopOrderProvider } from "./context/ShopOrderContext";
import { CouponProvider } from "./context/CouponContext";
import { BookingProvider } from "./context/BookingContext";

ReactDOM.createRoot(
  document.getElementById("root")!,
).render(
  <React.StrictMode>
    <PcProvider>
      <StationProvider>
        <StationSessionProvider>
          <ShopProvider>
            <ShopOrderProvider>
              <CouponProvider>
                <BookingProvider>
                  <App />
                </BookingProvider>
              </CouponProvider>
            </ShopOrderProvider>
          </ShopProvider>
        </StationSessionProvider>
      </StationProvider>
    </PcProvider>
  </React.StrictMode>,
);